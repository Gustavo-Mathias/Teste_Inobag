namespace DispenserApi.DTOs;

public sealed record DeliveryResponse
{
    public bool Success { get; init; }
    public string Message { get; init; } = string.Empty;
    public int ExternalStatusCode { get; init; }
    public string? RawData { get; init; }
}
