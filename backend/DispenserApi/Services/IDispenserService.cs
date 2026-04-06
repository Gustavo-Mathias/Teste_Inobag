using DispenserApi.DTOs;

namespace DispenserApi.Services;

public interface IDispenserService
{
    Task<DeliveryResponse> SendDeliveryAsync(DeliveryRequest request, CancellationToken cancellationToken = default);
}
