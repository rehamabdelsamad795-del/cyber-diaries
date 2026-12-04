namespace CyberDiaries.Api.Models;

public sealed class AuditLog
{
    public long Id { get; set; }
    public Guid? UserId { get; set; }
    public required string EventType { get; set; }
    public DateTime OccurredAtUtc { get; set; }
    public string? IpAddress { get; set; }

    public static AuditLog Create(string eventType, Guid? userId, HttpContext context) => new()
    {
        EventType = eventType,
        UserId = userId,
        OccurredAtUtc = DateTime.UtcNow,
        IpAddress = context.Connection.RemoteIpAddress?.ToString()
    };
}
