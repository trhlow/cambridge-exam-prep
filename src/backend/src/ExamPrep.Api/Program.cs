using ExamPrep.Api.Common;
using ExamPrep.Api.Admin;
using ExamPrep.Api.Auth;
using ExamPrep.Api.Content;
using ExamPrep.Api.Delivery;
using ExamPrep.Api.Demo;
using ExamPrep.Api.Realtime;
using ExamPrep.Api.Security;
using ExamPrep.Infrastructure;
using ExamPrep.Infrastructure.Content;
using ExamPrep.Infrastructure.Persistence;
using Microsoft.AspNetCore.DataProtection;
using Microsoft.EntityFrameworkCore;

// MySql.Data's async database calls block a thread each. Without spare threads a busy exam room (every candidate's
// heartbeat every 5 s) waits for the thread pool to grow, holding database connections meanwhile (VE-41 load test).
ThreadPool.GetMinThreads(out var minWorkers, out var minIo);
ThreadPool.SetMinThreads(Math.Max(minWorkers, 200), Math.Max(minIo, 200));

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddInfrastructure(builder.Configuration, Path.Combine(builder.Environment.ContentRootPath, "App_Data", "assets"));
builder.Services.AddStaffAuthentication(builder.Environment);
builder.Services.AddCandidateAuthentication(builder.Environment);
builder.Services.AddAssetAccess();
builder.Services.AddScoped<CandidateSectionQuery>();
builder.Services.AddScoped<PaperAssignment>();
builder.Services.AddScoped<CandidateCredentials>();
builder.Services.AddSingleton<LoginThrottle>();
builder.Services.AddScoped<ExamPrep.Api.Approvals.ApprovalService>();
builder.Services.Configure<ConverterOptions>(builder.Configuration.GetSection("Converter"));
builder.Services.AddSingleton<IPaperConverter, PythonPaperConverter>();

// Sign-in cookies and the re-printable candidate passwords are encrypted with this key ring; it must outlive a
// restart or a new container, so it lives in App_Data (git-ignored) unless DataProtection:KeysPath says otherwise.
var keysPath = builder.Configuration["DataProtection:KeysPath"];
builder.Services.AddDataProtection()
    .SetApplicationName("ExamPrep")
    .PersistKeysToFileSystem(new DirectoryInfo(string.IsNullOrWhiteSpace(keysPath)
        ? Path.Combine(builder.Environment.ContentRootPath, "App_Data", "keys")
        : Path.GetFullPath(Path.Combine(builder.Environment.ContentRootPath, keysPath))));
builder.Services.AddSignalR(options =>
{
    // VE-13: a candidate whose network drops is seen offline within seconds, not after the default 30 s. Clients
    // must ping more often than every 6 s (src/frontend/src/api/live.ts: 4 s), or quiet connections are cut (VE-41).
    options.KeepAliveInterval = TimeSpan.FromSeconds(5);
    options.ClientTimeoutInterval = TimeSpan.FromSeconds(12);
});
builder.Services.AddSingleton<RoomNotifier>();
builder.Services.AddHostedService<RoomBroadcaster>();
builder.Services.AddScoped<AttemptExpiry>();
builder.Services.AddHostedService<AttemptExpiryWorker>();
builder.Services.AddProblemDetails();
builder.Services.AddScoped<SecurityEventRecorder>();
builder.Services.AddControllers(options =>
{
    options.Filters.Add<SebActionFilter>();
    options.Filters.Add<LockContentionFilter>();
});
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks().AddDbContextCheck<ExamPrepDbContext>("database");

var app = builder.Build();

if (app.Configuration.GetValue<bool>("Database:MigrateOnStart"))
{
    // Docker (docker/docker-compose.yml) brings the schema up to date before anything reads it.
    using var scope = app.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>().Database.MigrateAsync();
}

await AdminBootstrapper.EnsureAdminAsync(app.Services, app.Configuration);

try
{
    using var scope = app.Services.CreateScope();
    var filled = await AudioDuration.FillMissingAsync(
        scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>(), scope.ServiceProvider.GetRequiredService<IAssetStorage>(), CancellationToken.None);
    if (filled > 0)
    {
        app.Logger.LogInformation("Read the length of {Count} recording(s) stored before lengths were kept.", filled);
    }
}
catch (Exception e)
{
    // Only the rewind cap and the monitor's audio end depend on it: the API still starts.
    app.Logger.LogError(e, "Reading the length of stored recordings failed.");
}

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();

    var demo = (app.Configuration.GetSection("Demo").Get<DemoOptions>() ?? new DemoOptions()).WithFoldersUnder(app.Environment.ContentRootPath);
    try
    {
        await DemoSeeder.SeedAsync(app.Services, demo, CancellationToken.None);
    }
    catch (Exception e)
    {
        // The demo is only a convenience (Review B12): whatever it hits, the API still starts.
        app.Logger.LogError(e, "The demo seeder failed; the API starts without the demo exam.");
    }
}

if (!app.Environment.IsDevelopment())
{
    // Unhandled errors become a plain ProblemDetails 500: no stack trace, SQL or path reaches the browser.
    app.UseExceptionHandler();
    app.UseHsts();
}

app.Use((context, next) =>
{
    // The API only returns JSON and exam files: nothing here may be framed, sniffed or leak a referrer.
    var headers = context.Response.Headers;
    headers.XContentTypeOptions = "nosniff";
    headers.XFrameOptions = "DENY";
    headers["Referrer-Policy"] = "no-referrer";
    headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
    return next(context);
});

app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.Use(SebActionFilter.GuardNegotiateAsync);
app.MapControllers();
app.MapHub<StaffRoomHub>(StaffRoomHub.Path);
app.MapHub<CandidateRoomHub>(CandidateRoomHub.Path);
app.MapHealthChecks("/health");

app.Run();

/// <summary>Entry point marker so integration tests can host the API with WebApplicationFactory.</summary>
public partial class Program;
