using DispenserApi.DTOs;
using DispenserApi.Services;
using Microsoft.AspNetCore.Mvc;

namespace DispenserApi.Controllers;

[ApiController]
[Route("api")]
public sealed class DeliveryController : ControllerBase
{
    private readonly IDispenserService _dispenserService;
    private readonly ILogger<DeliveryController> _logger;

    public DeliveryController(IDispenserService dispenserService, ILogger<DeliveryController> logger)
    {
        _dispenserService = dispenserService;
        _logger = logger;
    }

    /// <summary>
    /// Envia um comando de entrega para o dispenser configurado.
    /// </summary>
    [HttpPost("delivery")]
    [ProducesResponseType(typeof(DeliveryResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status502BadGateway)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status504GatewayTimeout)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status500InternalServerError)]
    public async Task<IActionResult> SendDelivery(
        [FromBody] DeliveryRequest request,
        CancellationToken cancellationToken)
    {
        _logger.LogInformation(
            "Requisicao de entrega recebida - posicao: {Position}, dispenser: {Name} em {Host}:{Port}",
            request.Position, request.Name, request.Host, request.Port);

        var result = await _dispenserService.SendDeliveryAsync(request, cancellationToken);

        return Ok(result);
    }
}
