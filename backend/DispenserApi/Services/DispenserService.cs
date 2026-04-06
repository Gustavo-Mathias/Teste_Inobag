using System.Net.Http.Json;
using DispenserApi.DTOs;
using DispenserApi.Exceptions;
using DispenserApi.Models;

namespace DispenserApi.Services;

public sealed class DispenserService : IDispenserService
{
    private const string HttpClientName = "DispenserClient";

    private readonly IHttpClientFactory _httpClientFactory;
    private readonly ILogger<DispenserService> _logger;

    public DispenserService(IHttpClientFactory httpClientFactory, ILogger<DispenserService> logger)
    {
        _httpClientFactory = httpClientFactory;
        _logger = logger;
    }

    public async Task<DeliveryResponse> SendDeliveryAsync(
        DeliveryRequest request,
        CancellationToken cancellationToken = default)
    {
        var targetUrl = BuildTargetUrl(request);

        _logger.LogInformation("[DispenserService] URL externa montada: {TargetUrl}", targetUrl);

        _logger.LogInformation(
            "Enviando comando de entrega para {TargetUrl} - posicao: {Position}, quantidade: {Quantity}",
            targetUrl, request.Position, request.Quantity);

        var client = _httpClientFactory.CreateClient(HttpClientName);

        var payload = new DispenserDeliveryPayload
        {
            Position = request.Position,
            Quantity = request.Quantity
        };

        try
        {
            var response = await client.PostAsJsonAsync(targetUrl, payload, cancellationToken);
            var rawBody = await response.Content.ReadAsStringAsync(cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                _logger.LogWarning(
                    "Dispenser em {TargetUrl} retornou status nao-2xx {StatusCode}. Corpo: {Body}",
                    targetUrl, (int)response.StatusCode, rawBody);

                throw new DispenserResponseException(
                    (int)response.StatusCode,
                    $"Dispenser retornou {(int)response.StatusCode}: {rawBody}");
            }

            _logger.LogInformation(
                "Comando de entrega aceito pelo dispenser para a posicao {Position}", request.Position);

            return new DeliveryResponse
            {
                Success = true,
                Message = "Comando de entrega enviado com sucesso",
                ExternalStatusCode = (int)response.StatusCode,
                RawData = rawBody
            };
        }
        catch (TaskCanceledException ex) when (!cancellationToken.IsCancellationRequested)
        {
            _logger.LogError(ex, "Timeout aguardando resposta do dispenser em {TargetUrl}", targetUrl);
            throw new DispenserTimeoutException($"A requisicao para {targetUrl} excedeu o tempo limite configurado");
        }
        catch (HttpRequestException ex) when (ex.HttpRequestError == HttpRequestError.ConnectionError
                                               || IsSocketConnectionRefused(ex))
        {
            _logger.LogError(ex, "Nao foi possivel alcancar o dispenser em {TargetUrl}", targetUrl);
            throw new DispenserConnectionException($"Conexao recusada pelo dispenser em {targetUrl}");
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Erro de rede ao acessar o dispenser em {TargetUrl}: {Message}", targetUrl, ex.Message);
            throw new DispenserConnectionException($"Erro de rede ao acessar {targetUrl}: {ex.Message}");
        }
    }

    private static string BuildTargetUrl(DeliveryRequest request)
    {
        var host = request.Host.TrimEnd('/');
        var encodedName = Uri.EscapeDataString(request.Name);
        return $"{host}:{request.Port}/v1/dispenser/delivery/?name={encodedName}";
    }

    private static bool IsSocketConnectionRefused(HttpRequestException ex)
        => ex.InnerException is System.Net.Sockets.SocketException socketEx
           && socketEx.SocketErrorCode == System.Net.Sockets.SocketError.ConnectionRefused;
}
