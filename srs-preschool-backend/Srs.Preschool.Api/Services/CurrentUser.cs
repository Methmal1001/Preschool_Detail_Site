namespace Srs.Preschool.Api.Services;

/// <summary>The name saved with every change. It is read from the login on every request, so it is always the current name.</summary>
public class CurrentUser
{
    public const string Visitor = "Website visitor";
    public string Name { get; set; } = Visitor;
}
