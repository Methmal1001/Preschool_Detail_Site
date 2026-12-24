using System.Text.RegularExpressions;
using Srs.Preschool.Api.Common;

namespace Srs.Preschool.Api.Services;

/// <summary>
/// Keeps uploaded files on disk. Pictures are public under /uploads.
/// Documents of an application are private and are only read through the admissions API.
/// </summary>
public partial class FileStore
{
    private const int MostPictureBytes = 8 * 1024 * 1024;
    public string Root { get; }
    public string Pictures => Path.Combine(Root, "uploads");
    private string Documents => Path.Combine(Root, "documents");

    [GeneratedRegex(@"^/(images|uploads|colouring)/[\w\-]+(\.[a-z0-9]+)?$")] private static partial Regex KnownPath();

    public FileStore(IConfiguration config, IWebHostEnvironment host)
    {
        Root = Path.GetFullPath(config["Storage:Root"] is { Length: > 0 } root ? root : "App_Data", host.ContentRootPath);
        Directory.CreateDirectory(Pictures);
        Directory.CreateDirectory(Documents);
    }

    /// <summary>The type of a file, read from its first bytes. Names and headers from the sender are not trusted.</summary>
    private static (string Extension, string ContentType)? TypeOf(ReadOnlySpan<byte> file) =>
        file.StartsWith("%PDF-"u8) ? ("pdf", "application/pdf")
        : file.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF]) ? ("jpg", "image/jpeg")
        : file.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]) ? ("png", "image/png")
        : file.Length > 12 && file.StartsWith("RIFF"u8) && file[8..].StartsWith("WEBP"u8) ? ("webp", "image/webp")
        : null;

    /// <summary>Saves a picture sent as a data URL and returns its path. A path that is already on the website is kept.</summary>
    public async Task<string> KeepPicture(string value, string field)
    {
        if (value.Length == 0 || KnownPath().IsMatch(value)) return value;
        ApiException Wrong(string message) => new(message, 400, new() { [field] = message });
        var comma = value.IndexOf(',');
        if (!value.StartsWith("data:image/", StringComparison.Ordinal) || comma < 0) throw Wrong("Choose a picture from this device or from the list.");
        if (value.Length > MostPictureBytes * 4 / 3 + 100) throw Wrong("This picture is too large. Use one up to 8 MB.");
        var bytes = new byte[(value.Length - comma) * 3 / 4 + 3];
        if (!Convert.TryFromBase64Chars(value.AsSpan(comma + 1), bytes, out var length) || TypeOf(bytes.AsSpan(0, length)) is not { Extension: not "pdf" } type) throw Wrong("This file could not be read as a picture.");
        var name = $"{Guid.NewGuid():N}.{type.Extension}";
        await File.WriteAllBytesAsync(Path.Combine(Pictures, name), bytes.AsMemory(0, length).ToArray());
        return $"/uploads/{name}";
    }

    /// <summary>Saves one document of an application. Returns its name on disk and its real type.</summary>
    public async Task<(string StoredName, string ContentType)> KeepDocument(IFormFile file)
    {
        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var bytes = memory.ToArray();
        if (TypeOf(bytes) is not { Extension: not "webp" } type) throw new ApiException($"{file.FileName} was not added. Use a PDF, JPG or PNG file.");
        var name = $"{Guid.NewGuid():N}.{type.Extension}";
        await File.WriteAllBytesAsync(Path.Combine(Documents, name), bytes);
        return (name, type.ContentType);
    }

    public string? DocumentPath(string storedName)
    {
        var path = Path.Combine(Documents, Path.GetFileName(storedName));
        return storedName.Length > 0 && File.Exists(path) ? path : null;
    }
}
