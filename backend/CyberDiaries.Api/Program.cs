using System.Security.Cryptography;
using System.Text;
using System.Text.RegularExpressions;
using CyberDiaries.Api.Data;
using CyberDiaries.Api.Models;
using Microsoft.AspNetCore.Antiforgery;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;

const string SessionCookieName = "CD-SESSION";
var builder = WebApplication.CreateBuilder(args);

var connectionString = builder.Configuration.GetConnectionString("Default")
    ?? Environment.GetEnvironmentVariable("ConnectionStrings__Default")
    ?? "Host=localhost;Port=5432;Database=cyber_diaries;Username=cyber_app;Password=local_dev_only_change_me";

builder.Services.AddDbContext<AppDbContext>(options => options.UseNpgsql(connectionString));
builder.Services.AddScoped<IPasswordHasher<AppUser>, PasswordHasher<AppUser>>();
builder.Services.AddAntiforgery(options =>
{
    options.HeaderName = "X-CSRF-TOKEN";
    options.Cookie.Name = "CD-CSRF";
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Strict;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest : CookieSecurePolicy.Always;
});
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddFixedWindowLimiter("auth", limiter =>
    {
        limiter.PermitLimit = 8;
        limiter.Window = TimeSpan.FromMinutes(1);
        limiter.QueueLimit = 0;
        limiter.AutoReplenishment = true;
    });
});
builder.Services.AddProblemDetails();
builder.Services.AddHealthChecks();

var app = builder.Build();

app.UseExceptionHandler();
app.Use(async (context, next) =>
{
    context.Response.Headers["X-Content-Type-Options"] = "nosniff";
    context.Response.Headers["X-Frame-Options"] = "DENY";
    context.Response.Headers["Referrer-Policy"] = "strict-origin-when-cross-origin";
    context.Response.Headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()";
    context.Response.Headers["Cache-Control"] = "no-store";
    if (!app.Environment.IsDevelopment())
        context.Response.Headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains";
    await next();
});
app.UseRateLimiter();

app.MapGet("/health", () => Results.Ok(new { status = "ok", service = "Cyber Diaries API" }));
app.MapGet("/api/security/csrf", (HttpContext context, IAntiforgery antiforgery) =>
{
    var tokens = antiforgery.GetAndStoreTokens(context);
    return Results.Ok(new { requestToken = tokens.RequestToken });
});

app.MapPost("/api/auth/register", async (
    RegisterRequest request,
    HttpContext http,
    IAntiforgery antiforgery,
    AppDbContext db,
    IPasswordHasher<AppUser> hasher,
    CancellationToken ct) =>
{
    if (!await ValidateCsrf(http, antiforgery)) return Results.BadRequest(new { message = "Security token validation failed. Refresh and try again." });

    var fullName = (request.FullName ?? "").Trim();
    var email = (request.Email ?? "").Trim().ToLowerInvariant();
    if (fullName.Length is < 2 or > 80 || !Regex.IsMatch(fullName, @"^[\p{L}\p{M}][\p{L}\p{M}\s.'-]{1,79}$"))
        return Results.ValidationProblem(new Dictionary<string, string[]> { ["fullName"] = ["Enter a valid name (2–80 characters)."] });
    if (email.Length > 254 || !System.Net.Mail.MailAddress.TryCreate(email, out var address) || address.Address != email)
        return Results.ValidationProblem(new Dictionary<string, string[]> { ["email"] = ["Enter a valid email address."] });
    if (request.Password is null || request.Password.Length is < 12 or > 128 ||
        !request.Password.Any(char.IsUpper) || !request.Password.Any(char.IsLower) ||
        !request.Password.Any(char.IsDigit) || !request.Password.Any(c => !char.IsLetterOrDigit(c)))
        return Results.ValidationProblem(new Dictionary<string, string[]> { ["password"] = ["Use 12–128 characters including upper/lowercase letters, a number, and a symbol."] });

    if (await db.Users.AnyAsync(x => x.Email == email, ct))
        return Results.Conflict(new { message = "An account with this email already exists." });

var user = new AppUser
{
    Id = Guid.NewGuid(),
    FullName = fullName,
    Email = email,
    PasswordHash = string.Empty,
    Role = "Student",
    CreatedAtUtc = DateTime.UtcNow
};
    user.PasswordHash = hasher.HashPassword(user, request.Password);
    db.Users.Add(user);
    db.AuditLogs.Add(AuditLog.Create("account.registered", user.Id, http));
    await db.SaveChangesAsync(ct);
    await CreateSession(user, http, db, app.Environment, ct);
    return Results.Created("/api/auth/me", new { id = user.Id, fullName = user.FullName, email = user.Email, role = user.Role });
}).RequireRateLimiting("auth");

app.MapPost("/api/auth/login", async (
    LoginRequest request,
    HttpContext http,
    IAntiforgery antiforgery,
    AppDbContext db,
    IPasswordHasher<AppUser> hasher,
    CancellationToken ct) =>
{
    if (!await ValidateCsrf(http, antiforgery)) return Results.BadRequest(new { message = "Security token validation failed. Refresh and try again." });
    var email = (request.Email ?? "").Trim().ToLowerInvariant();
    var user = await db.Users.SingleOrDefaultAsync(x => x.Email == email, ct);
    if (user is null || string.IsNullOrWhiteSpace(request.Password))
        return Results.Unauthorized();
    var verification = hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
    if (verification == PasswordVerificationResult.Failed)
    {
        db.AuditLogs.Add(AuditLog.Create("auth.login_failed", user.Id, http));
        await db.SaveChangesAsync(ct);
        return Results.Unauthorized();
    }
    if (verification == PasswordVerificationResult.SuccessRehashNeeded)
        user.PasswordHash = hasher.HashPassword(user, request.Password);

    await RevokeExistingCookieSession(http, db, ct);
    await CreateSession(user, http, db, app.Environment, ct);
    db.AuditLogs.Add(AuditLog.Create("auth.login_succeeded", user.Id, http));
    await db.SaveChangesAsync(ct);
    return Results.Ok(new { id = user.Id, fullName = user.FullName, email = user.Email, role = user.Role });
}).RequireRateLimiting("auth");

app.MapGet("/api/auth/me", async (HttpContext http, AppDbContext db, CancellationToken ct) =>
{
    var user = await GetCurrentUser(http, db, ct);
    return user is null
        ? Results.Unauthorized()
        : Results.Ok(new { id = user.Id, fullName = user.FullName, email = user.Email, role = user.Role });
});

app.MapPost("/api/auth/logout", async (HttpContext http, IAntiforgery antiforgery, AppDbContext db, CancellationToken ct) =>
{
    if (!await ValidateCsrf(http, antiforgery)) return Results.BadRequest(new { message = "Security token validation failed." });
    var current = await GetCurrentUser(http, db, ct);
    await RevokeExistingCookieSession(http, db, ct);
    if (current is not null)
    {
        db.AuditLogs.Add(AuditLog.Create("auth.logout", current.Id, http));
        await db.SaveChangesAsync(ct);
    }
    http.Response.Cookies.Delete(SessionCookieName, CookieOptions(app.Environment));
    return Results.NoContent();
});

app.MapGet("/api/admin/ping", async (HttpContext http, AppDbContext db, CancellationToken ct) =>
{
    var user = await GetCurrentUser(http, db, ct);
    if (user is null) return Results.Unauthorized();
    if (user.Role != "Admin") return Results.Forbid();
    return Results.Ok(new { message = "Admin authorization passed." });
});

app.MapHealthChecks("/health/ready");
app.Run();



static CookieOptions CookieOptions(IWebHostEnvironment environment) => new()
{
    HttpOnly = true,
    Secure = !environment.IsDevelopment(),
    SameSite = SameSiteMode.Lax,
    Path = "/",
    IsEssential = true,
    MaxAge = TimeSpan.FromHours(8)
};

static async Task<bool> ValidateCsrf(HttpContext http, IAntiforgery antiforgery)
{
    try { await antiforgery.ValidateRequestAsync(http); return true; }
    catch (AntiforgeryValidationException) { return false; }
}

static string HashToken(string token) =>
    Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));

static async Task CreateSession(AppUser user, HttpContext http, AppDbContext db, IWebHostEnvironment environment, CancellationToken ct)
{
    var token = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));
    db.UserSessions.Add(new UserSession
    {
        Id = Guid.NewGuid(), UserId = user.Id, TokenHash = HashToken(token),
        CreatedAtUtc = DateTime.UtcNow, ExpiresAtUtc = DateTime.UtcNow.AddHours(8),
        LastSeenAtUtc = DateTime.UtcNow
    });
    await db.SaveChangesAsync(ct);
    http.Response.Cookies.Append(SessionCookieName, token, CookieOptions(environment));
}

static async Task RevokeExistingCookieSession(HttpContext http, AppDbContext db, CancellationToken ct)
{
    if (http.Request.Cookies.TryGetValue(SessionCookieName, out var token) && !string.IsNullOrWhiteSpace(token))
    {
        var hash = HashToken(token);
        var session = await db.UserSessions.SingleOrDefaultAsync(x => x.TokenHash == hash, ct);
        if (session is not null) session.RevokedAtUtc = DateTime.UtcNow;
        await db.SaveChangesAsync(ct);
    }
}

static async Task<AppUser?> GetCurrentUser(HttpContext http, AppDbContext db, CancellationToken ct)
{
    if (!http.Request.Cookies.TryGetValue(SessionCookieName, out var token) || string.IsNullOrWhiteSpace(token))
        return null;
    var hash = HashToken(token);
    var now = DateTime.UtcNow;
    var session = await db.UserSessions.Include(x => x.User)
        .SingleOrDefaultAsync(x => x.TokenHash == hash && x.RevokedAtUtc == null && x.ExpiresAtUtc > now, ct);
    if (session is null || session.User.IsDisabled) return null;
    session.LastSeenAtUtc = now;
    await db.SaveChangesAsync(ct);
    return session.User;
}

record RegisterRequest(string? FullName, string? Email, string? Password);
record LoginRequest(string? Email, string? Password);
