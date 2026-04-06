using System.Text.Json.Serialization;

namespace DispenserApi.Models;

internal sealed record DispenserDeliveryPayload
{
    [JsonPropertyName("position")]
    public string Position { get; init; } = string.Empty;

    [JsonPropertyName("quantity")]
    public int Quantity { get; init; }
}
