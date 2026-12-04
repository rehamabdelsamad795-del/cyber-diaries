# Cyber Diaries Security Baseline — Initial Scaffold

| Control | Initial implementation | Status / follow-up |
|---|---|---|
| Password storage | ASP.NET Core PasswordHasher | Implemented |
| Session token | Cryptographically random opaque token; SHA-256 hash stored | Implemented |
| Cookie flags | HttpOnly, SameSite=Lax, Secure outside Development | Implemented; production HTTPS required |
| Session invalidation | Server-side revocation on logout and before new login | Implemented |
| Session expiry | 8-hour expiry | Implemented; policy may be tuned |
| CSRF | ASP.NET Core antiforgery header token | Implemented for state-changing auth endpoints |
| Rate limiting | Fixed-window login/register policy | Implemented; production should add IP/account-aware distributed limiting |
| DTO validation | Server-side name/email/password validation | Implemented |
| SQL injection | EF Core parameterized LINQ | Implemented |
| DB constraints | Unique email, role check, session token hash uniqueness | Implemented |
| RBAC | Admin-only sample endpoint; public registration fixed to Student | Initial implementation |
| Ownership checks | Must be applied to every learner-owned resource endpoint | Required when those endpoints are added |
| Audit logging | Account registration and login events | Initial implementation; add logout, role, lab, scoring events |
| Security headers | X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy, HSTS in production | Initial implementation |
| Secrets | Environment variable supported; local example only | Production secret manager required |
| Server-side scoring | Not part of auth scaffold | Required in challenge service |
| Lab isolation | Not started in this scaffold | Separate Lab Service required |

## Required next security work
1. Add account lockout / risk-based throttling and generic login error responses.
2. Add password reset and email verification using one-time hashed tokens.
3. Add session rotation policy, concurrent-session management, and periodic cleanup.
4. Add a centralized authorization policy service and ownership checks to all domain endpoints.
5. Add audit retention, structured logging, alerting, and log access controls.
6. Add automated tests: registration validation, login, CSRF rejection, rate limiting, session expiry/revocation, RBAC, BOLA/IDOR.
7. Implement Lab Service separately. Never expose Docker Engine or Docker socket to the public API.
