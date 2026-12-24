namespace Srs.Preschool.Api.Common;

public static class Slug
{
    /// <summary>"Sports Day!" becomes "sports-day". Text without Latin letters gets a short random name.</summary>
    public static string From(string text)
    {
        var clean = System.Text.RegularExpressions.Regex.Replace(text.ToLowerInvariant().Normalize(System.Text.NormalizationForm.FormKD), "[^a-z0-9]+", "-").Trim('-');
        return clean.Length > 0 ? clean[..Math.Min(clean.Length, 120)] : $"page-{Guid.NewGuid().ToString("N")[..8]}";
    }
}
