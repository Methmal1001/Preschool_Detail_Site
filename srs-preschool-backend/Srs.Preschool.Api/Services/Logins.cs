using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;

namespace Srs.Preschool.Api.Services;

/// <summary>Passwords, and the signed token that says who is signed in.</summary>
public class Logins(SymmetricSecurityKey key, TimeProvider clock)
{
    public const string Cookie = "srs_token";
    private static readonly TimeSpan Lasts = TimeSpan.FromHours(8);
    private static readonly PasswordHasher<Account> Hasher = new();
    /// <summary>Checked when an email is unknown, so the answer takes as long as for a known one.</summary>
    private static readonly string NobodysHash = Hasher.HashPassword(new Account(), Guid.NewGuid().ToString());

    public static bool Matches(Account? account, string password)
    {
        var hash = account?.PasswordHash is { Length: > 0 } own ? own : NobodysHash;
        return Hasher.VerifyHashedPassword(new Account(), hash, password) != PasswordVerificationResult.Failed && account is not null;
    }

    /// <summary>Sets a new password and signs the account out everywhere.</summary>
    public static void SetPassword(Account account, string password, string field = "password")
    {
        if (password.Length is < 8 or > 100 || !password.Any(char.IsLetter) || !password.Any(char.IsDigit))
            throw new ApiException("Use at least 8 characters with a letter and a number.", 400, new() { [field] = "Use at least 8 characters with a letter and a number." });
        account.PasswordHash = Hasher.HashPassword(account, password);
        account.FailedLogins = 0;
        account.LockedUntil = null;
        SignOutEverywhere(account);
    }

    public static void SignOutEverywhere(Account account) => account.SecurityStamp = Guid.NewGuid().ToString("N");

    public static async Task RequireFreeEmail(AppDbContext db, string email)
    {
        if (await db.Accounts.AnyAsync(account => account.Email == email)) throw new ApiException("A login with this email already exists.", 409, new() { ["email"] = "Already in use" });
    }

    /// <summary>What the website may know about the person who is signed in.</summary>
    public static object Session(Account account) => new { account.Id, account.Name, account.Email, account.Role, account.ParentId };

    public void SignIn(HttpContext context, Account account)
    {
        List<Claim> claims = [new("sub", account.Id.ToString()), new("role", account.Role), new("stamp", account.SecurityStamp)];
        if (account.ParentId is { } parentId) claims.Add(new("parentId", parentId.ToString()));
        var now = clock.GetUtcNow().UtcDateTime;
        var token = new JwtSecurityToken("srs-preschool", "srs-preschool", claims, now, now + Lasts, new SigningCredentials(key, SecurityAlgorithms.HmacSha256));
        context.Response.Cookies.Append(Cookie, new JwtSecurityTokenHandler().WriteToken(token), Options(context, Lasts));
    }

    public static void SignOut(HttpContext context) => context.Response.Cookies.Delete(Cookie, Options(context, null));

    // Scripts cannot read this cookie, and other websites cannot make the browser send it.
    private static CookieOptions Options(HttpContext context, TimeSpan? lasts) =>
        new() { HttpOnly = true, SameSite = SameSiteMode.Strict, Secure = context.Request.IsHttps, Path = "/", MaxAge = lasts };

    /// <summary>The signing key from the settings (Jwt__Key), or one made on the first start and kept outside the repository.</summary>
    public static SymmetricSecurityKey LoadKey(IConfiguration config, string folder)
    {
        if (config["Jwt:Key"] is { Length: >= 32 } configured) return new(System.Text.Encoding.UTF8.GetBytes(configured));
        var file = Path.Combine(folder, "jwt.key");
        if (!File.Exists(file))
        {
            Directory.CreateDirectory(folder);
            File.WriteAllText(file, Convert.ToBase64String(RandomNumberGenerator.GetBytes(64)));
        }
        return new(Convert.FromBase64String(File.ReadAllText(file)));
    }
}
