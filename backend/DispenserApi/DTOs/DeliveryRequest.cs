using System.ComponentModel.DataAnnotations;

namespace DispenserApi.DTOs;

public sealed record DeliveryRequest
{
    [Required(ErrorMessage = "A posicao e obrigatoria")]
    [RegularExpression(@"^[A-Z]\d+$", ErrorMessage = "A posicao deve seguir o padrao 'A1', 'B2', etc.")]
    public string Position { get; init; } = string.Empty;

    [Range(1, 100, ErrorMessage = "A quantidade deve estar entre 1 e 100")]
    public int Quantity { get; init; } = 1;

    [Required(ErrorMessage = "O host e obrigatorio")]
    [RegularExpression(@"^https?://.+", ErrorMessage = "O host deve ser uma URL HTTP/HTTPS valida (ex.: http://localhost)")]
    public string Host { get; init; } = string.Empty;

    [Range(1, 65535, ErrorMessage = "A porta deve estar entre 1 e 65535")]
    public int Port { get; init; }

    [Required(ErrorMessage = "O nome e obrigatorio")]
    [StringLength(100, MinimumLength = 1, ErrorMessage = "O nome deve ter entre 1 e 100 caracteres")]
    public string Name { get; init; } = string.Empty;
}
