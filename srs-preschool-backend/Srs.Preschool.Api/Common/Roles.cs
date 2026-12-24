using System.Security.Claims;

namespace Srs.Preschool.Api.Common;

public static class Roles
{
    public const string Admin = "Super Admin", Teacher = "Teacher", Admissions = "Admissions Officer", Editor = "Content Editor", Parent = "Parent";
    public static readonly string[] Staff = [Admin, Teacher, Admissions, Editor];

    public static string Role(this ClaimsPrincipal user) => user.FindFirstValue("role") ?? "";
    public static int AccountId(this ClaimsPrincipal user) => int.Parse(user.FindFirstValue("sub") ?? "0");
    public static int? ParentId(this ClaimsPrincipal user) => int.TryParse(user.FindFirstValue("parentId"), out var id) ? id : null;
    public static bool IsStaff(this ClaimsPrincipal user) => Staff.Contains(user.Role());
    /// <summary>The Super Admin can do everything; other roles need to be named.</summary>
    public static bool Can(this ClaimsPrincipal user, params string[] roles) => user.Role() == Admin || roles.Contains(user.Role());
    public static void Require(this ClaimsPrincipal user, params string[] roles) { if (!user.Can(roles)) throw ApiException.Forbidden(); }
}
