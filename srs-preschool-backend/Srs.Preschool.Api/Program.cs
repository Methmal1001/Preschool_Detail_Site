using System.Threading.RateLimiting;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.FileProviders;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Services;

var builder = WebApplication.CreateBuilder(args);
var services = builder.Services;
var files = new FileStore(builder.Configuration, builder.Environment);
var key = Logins.LoadKey(builder.Configuration, files.Root);

builder.WebHost.ConfigureKestrel(server => { server.Limits.MaxRequestBodySize = 30 * 1024 * 1024; server.AddServerHeader = false; });
services.AddDbContext<AppDbContext>(options => options.UseSqlServer(builder.Configuration.GetConnectionString("Default")));
services.AddSingleton(files);
services.AddSingleton(new Logins(key, TimeProvider.System));
services.AddScoped<CurrentUser>();
services.AddScoped<SiteValues>();
services.AddScoped<SchoolPages>();

services.AddControllers().AddJsonOptions(options => Json.Configure(options.JsonSerializerOptions));
services.Configure<ApiBehaviorOptions>(options => options.InvalidModelStateResponseFactory = context =>
    new BadRequestObjectResult(new { message = "Please check the form.", fields = context.ModelState.Where(entry => entry.Value!.Errors.Count > 0).ToDictionary(entry => Json.Camel(entry.Key.TrimStart('$', '.')), _ => "Please check this.") }));
services.AddEndpointsApiExplorer();
services.AddSwaggerGen(options => options.CustomSchemaIds(type => type.FullName!.Replace('+', '.')));

services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(options =>
{
    options.MapInboundClaims = false;
    options.TokenValidationParameters = new() { ValidIssuer = "srs-preschool", ValidAudience = "srs-preschool", IssuerSigningKey = key, RoleClaimType = "role", ClockSkew = TimeSpan.FromMinutes(1) };
    options.Events = new()
    {
        // The website sends the token in a cookie. Other programs can use the Authorization header.
        OnMessageReceived = context => { context.Token = context.Request.Cookies[Logins.Cookie]; return Task.CompletedTask; },
        // A login that was switched off, or whose password or role changed, stops working at once.
        OnTokenValidated = async context =>
        {
            var db = context.HttpContext.RequestServices.GetRequiredService<AppDbContext>();
            var (id, stamp) = (context.Principal!.AccountId(), context.Principal!.FindFirst("stamp")?.Value);
            var name = await db.Accounts.Where(a => a.Id == id && a.SecurityStamp == stamp && a.Status == "Active").Select(a => a.Name).FirstOrDefaultAsync();
            if (name is null) context.Fail("signed out");
            else context.HttpContext.RequestServices.GetRequiredService<CurrentUser>().Name = name;
        },
        OnChallenge = context =>
        {
            context.HandleResponse();
            context.Response.StatusCode = 401;
            return context.Response.WriteAsJsonAsync(new { message = "Please sign in again." });
        }
    };
});
services.AddAuthorization();

services.AddRateLimiter(options =>
{
    var on = builder.Configuration.GetValue("RateLimits:Enabled", true);
    void Limit(string name, int times, int minutes) => options.AddPolicy(name, context => on
        ? RateLimitPartition.GetFixedWindowLimiter(context.Connection.RemoteIpAddress?.ToString() ?? "", _ => new() { PermitLimit = times, Window = TimeSpan.FromMinutes(minutes) })
        : RateLimitPartition.GetNoLimiter(""));
    Limit("login", 20, 1);
    Limit("track", 20, 1);
    Limit("apply", 10, 10);
    Limit("write", 20, 10);
    options.OnRejected = async (context, cancellation) =>
    {
        context.HttpContext.Response.StatusCode = 429;
        await context.HttpContext.Response.WriteAsJsonAsync(new { message = "Too many tries. Please wait a few minutes and try again." }, cancellation);
    };
});
// The website passes the address of the visitor on. Only a proxy on this computer is trusted.
services.Configure<ForwardedHeadersOptions>(options => options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto);

var app = builder.Build();
app.UseForwardedHeaders();

// Every problem leaves as { message, fields }, without technical details.
app.Use(async (context, next) =>
{
    (int Status, string Message, Dictionary<string, string>? Fields)? problem = null;
    try { await next(); }
    catch (ApiException error) { problem = (error.Status, error.Message, error.Fields); }
    catch (DbUpdateException error) when (error.InnerException is SqlException { Number: 2601 or 2627 }) { problem = (409, "This was already saved, or someone else is using the same details.", null); }
    catch (BadHttpRequestException error) { problem = (error.StatusCode, "This could not be read. Files may be too large.", null); }
    catch (OperationCanceledException) when (context.RequestAborted.IsCancellationRequested) { return; }
    catch (Exception error)
    {
        app.Logger.LogError(error, "{Method} {Path} failed", context.Request.Method, context.Request.Path);
        problem = error is SqlException ? (503, "The database cannot be reached. Please try again in a moment.", null) : (500, "Something went wrong. Please try again.", null);
    }
    if (problem is not { } found || context.Response.HasStarted) return;
    context.Response.Clear();
    context.Response.StatusCode = found.Status;
    await context.Response.WriteAsJsonAsync(new { message = found.Message, fields = found.Fields }, Json.Options);
});

app.Use((context, next) =>
{
    context.Response.Headers.XContentTypeOptions = "nosniff";
    if (context.Request.Path.StartsWithSegments("/api")) context.Response.Headers.CacheControl = "no-store";
    return next();
});
app.UseStaticFiles(new StaticFileOptions
{
    FileProvider = new PhysicalFileProvider(files.Pictures), RequestPath = "/uploads",
    OnPrepareResponse = context => context.Context.Response.Headers.CacheControl = "public, max-age=31536000, immutable"
});
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
    app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();
}
app.UseAuthentication();
app.UseRateLimiter();
app.UseAuthorization();
app.MapControllers();
app.Run();
