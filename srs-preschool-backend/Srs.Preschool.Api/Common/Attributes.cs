namespace Srs.Preschool.Api.Common;

/// <summary>Only the server sets this value. Anything a client sends for it is ignored.</summary>
[AttributeUsage(AttributeTargets.Property)] public sealed class ServerSetAttribute : Attribute;

/// <summary>Can be sent when a record is created, and is ignored in later changes.</summary>
[AttributeUsage(AttributeTargets.Property)] public sealed class CreateOnlyAttribute : Attribute;

/// <summary>Holds the path of a picture. An uploaded data URL is stored as a file and replaced by its path.</summary>
[AttributeUsage(AttributeTargets.Property)] public sealed class PictureAttribute : Attribute;

/// <summary>Holds a web address: https://…, http://… or a path on this website.</summary>
[AttributeUsage(AttributeTargets.Property)] public sealed class WebAddressAttribute : Attribute;
