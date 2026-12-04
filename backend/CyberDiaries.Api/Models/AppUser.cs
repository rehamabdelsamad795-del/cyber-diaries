namespace CyberDiaries.Api.Models;

public sealed class AppUser
{
    public Guid Id { get; set; }
    public required string FullName { get; set; }
    public required string Email { get; set; }
    public required string PasswordHash { get; set; }
    public required string Role { get; set; } = "Student";
    public DateTime CreatedAtUtc { get; set; }
    public bool IsDisabled { get; set; }
    public ICollection<UserSession> Sessions { get; set; } = new List<UserSession>();
}
