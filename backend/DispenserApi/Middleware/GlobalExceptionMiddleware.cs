using System.Text.Json;
using DispenserApi.Exceptions;
using Microsoft.AspNetCore.Mvc;

namespace DispenserApi.Middleware;

public sealed class GlobalExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<GlobalExceptionMiddleware> _logger;

    public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex,
                "Excecao nao tratada ao processar {Method} {Path}",
                context.Request.Method,
                context.Request.Path);

            await WriteErrorResponseAsync(context, ex);
        }
    }

    private static async Task WriteErrorResponseAsync(HttpContext context, Exception exception)
    {
        var (statusCode, title, detail) = MapException(exception);

        var problem = new ProblemDetails
        {
            Status = statusCode,
            Title = title,
            Detail = detail,
            Instance = context.Request.Path
        };

        context.Response.StatusCode = statusCode;
        context.Response.ContentType = "application/problem+json";

        var json = JsonSerializer.Serialize(problem);
        await context.Response.WriteAsync(json);
    }

    private static (int statusCode, string title, string detail) MapException(Exception exception)
        => exception switch
        {
            DispenserTimeoutException e =>
                (StatusCodes.Status504GatewayTimeout, "Tempo limite do gateway", e.Message),

            DispenserConnectionException e =>
                (StatusCodes.Status502BadGateway, "Falha de gateway", e.Message),

            DispenserResponseException e =>
                (e.ExternalStatusCode, "Erro de servico externo", e.Message),

            _ => (StatusCodes.Status500InternalServerError, "Erro interno do servidor",
                  "Ocorreu um erro inesperado. Tente novamente mais tarde.")
        };
}
