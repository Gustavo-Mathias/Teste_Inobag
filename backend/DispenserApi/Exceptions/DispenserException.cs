namespace DispenserApi.Exceptions;

public abstract class DispenserException : Exception
{
    protected DispenserException(string message) : base(message) { }
}

public sealed class DispenserTimeoutException : DispenserException
{
    public DispenserTimeoutException(string message) : base(message) { }
}

public sealed class DispenserConnectionException : DispenserException
{
    public DispenserConnectionException(string message) : base(message) { }
}

public sealed class DispenserResponseException : DispenserException
{
    public int ExternalStatusCode { get; }

    public DispenserResponseException(int externalStatusCode, string message)
        : base(message)
    {
        ExternalStatusCode = externalStatusCode;
    }
}
