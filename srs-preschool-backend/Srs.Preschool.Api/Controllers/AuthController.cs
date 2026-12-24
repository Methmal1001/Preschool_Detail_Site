using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

[ApiController, Route("api/auth")]
public class AuthController(AppDbContext db, Logins logins) : ControllerBase
{
    private const int MostTries = 8;
    private static readonly TimeSpan Pause = TimeSpan.FromMinutes(5);

    public record LoginForm(string? Email, string? Password);
    public record PasswordForm(string? Current, string? Next);

    [HttpPost("login"), EnableRateLimiting("login")]
    public async Task<object> Login(LoginForm form)
    {
        var email = form.Email?.Trim() ?? "";
        var account = await db.Accounts.FirstOrDefaultAsync(a => a.Email == email);
        if (account?.LockedUntil > DateTime.UtcNow) throw new ApiException("Too many tries. Please wait five minutes and try again.", 429);
        if (!Logins.Matches(account, form.Password ?? ""))
        {
            if (account is not null)
            {
                if (++account.FailedLogins >= MostTries) (account.FailedLogins, account.LockedUntil) = (0, DateTime.UtcNow + Pause);
                await db.SaveChangesAsync();
            }
            throw new ApiException("That email and password do not match. Please try again.", 401);
        }
        if (account!.Status != "Active") throw new ApiException("This account is inactive. Please contact the school office.", 403);
        if (account.FailedLogins > 0 || account.LockedUntil is not null)
        {
            (account.FailedLogins, account.LockedUntil) = (0, null);
            await db.SaveChangesAsync();
        }
        logins.SignIn(HttpContext, account);
        return Logins.Session(account);
    }

    [HttpPost("logout")]
    public IActionResult Logout()
    {
        Logins.SignOut(HttpContext);
        return NoContent();
    }

    [HttpGet("me"), Authorize]
    public async Task<object> Me() => Logins.Session(await db.Accounts.FirstAsync(a => a.Id == User.AccountId()));

    [HttpPost("change-password"), Authorize, EnableRateLimiting("login")]
    public async Task<IActionResult> ChangePassword(PasswordForm form)
    {
        var account = await db.Accounts.FirstAsync(a => a.Id == User.AccountId());
        if (!Logins.Matches(account, form.Current ?? "")) throw new ApiException("Your current password is not correct.", 400, new() { ["current"] = "Not correct" });
        Logins.SetPassword(account, form.Next ?? "", "next");
        await db.SaveChangesAsync();
        // Other devices are signed out. This one gets a new token and stays signed in.
        logins.SignIn(HttpContext, account);
        return NoContent();
    }
}
