namespace PashevLab2CDT.Common;

public enum ErrorKind { Missing, Invalid, Conflict, Unreachable }

public abstract record Result<T> where T : notnull
{
    private Result() { }

    public sealed record Success(T Value) : Result<T>;
    public sealed record Failure(ErrorKind Kind, string Message) : Result<T>;

    public static Result<T> Ok(T value) => new Success(value);
    public static Result<T> Fail(ErrorKind kind, string message) => new Failure(kind, message);
}
