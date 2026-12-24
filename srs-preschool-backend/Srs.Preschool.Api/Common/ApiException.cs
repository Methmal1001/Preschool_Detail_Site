namespace Srs.Preschool.Api.Common;

/// <summary>A problem the person using the website should read. Becomes { message, fields } with the given status.</summary>
public class ApiException(string message, int status = 400, Dictionary<string, string>? fields = null) : Exception(message)
{
    public int Status { get; } = status;
    public Dictionary<string, string>? Fields { get; } = fields;

    public static ApiException NotFound() => new("This record no longer exists.", 404);
    public static ApiException Forbidden(string message = "Your role does not have access to this.") => new(message, 403);
}
