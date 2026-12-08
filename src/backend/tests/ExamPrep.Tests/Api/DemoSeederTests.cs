using System.Net;
using System.Net.Http.Json;
using System.Text.Json.Nodes;
using ExamPrep.Api.Demo;
using ExamPrep.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;

namespace ExamPrep.Tests.Api;

/// <summary>
/// Development only: the demo seeder imports the sample papers, opens an A2 exam (and a B1 exam) without candidates and
/// makes the demo staff accounts; a manager of candidates then enters candidates in the staff portal.
/// </summary>
public sealed class DemoSeederTests(ApiFixture api) : IClassFixture<ApiFixture>
{
    private readonly CancellationToken ct = TestContext.Current.CancellationToken;

    private sealed record LoginRequest(string Username, string Password);

    private sealed record PinRequest(string Pin);

    private sealed record Section(int Id, int OrderNo, string Title, int DurationMinutes, string Status);

    private static DemoOptions Options() => new()
    {
        Enabled = true,
        SamplesRoot = Path.Combine(AppContext.BaseDirectory, "Samples"),
        ExamName = $"Demo {Guid.NewGuid():N}",
        SessionPin = "4821",
    };

    private async Task<int> ExamIdAsync(string name)
    {
        using var scope = api.Factory.Services.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>().Exams.Where(e => e.Name == name).Select(e => e.Id).SingleAsync(ct);
    }

    /// <summary>A candidate entered as a manager of candidates would (the exam is open, so with a computer number), signed in.</summary>
    private async Task<HttpClient> CandidateOfAsync(int examId, string pin)
    {
        using var admin = await api.AdminClientAsync();
        (await admin.PostAsJsonAsync($"/api/admin/exams/{examId}/candidates",
            new { candidates = new[] { new { candidateNumber = "0001", firstName = "Long", lastName = "Tran", seatNo = "1" } } }, ct)).EnsureSuccessStatusCode();
        var slip = (await admin.GetFromJsonAsync<List<JsonObject>>($"/api/staff/exams/{examId}/login-slips", ct))!.Single();
        var client = api.CreateClient();
        (await client.PostAsJsonAsync("/api/candidate/auth/login", new LoginRequest((string)slip["username"]!, (string)slip["password"]!), ct)).EnsureSuccessStatusCode();
        (await client.PostAsJsonAsync("/api/candidate/auth/pin", new PinRequest(pin), ct)).EnsureSuccessStatusCode();
        return client;
    }

    [Fact]
    public async Task Seed_OpensAnA2ExamWithoutCandidates_ThatACandidateEnteredInThePortalCanTake()
    {
        api.SkipIfUnavailable();
        var options = Options();

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        var examId = await ExamIdAsync(options.ExamName);
        using (var scope = api.Factory.Services.CreateScope())
        {
            Assert.False(await scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>().Candidates.AnyAsync(c => c.ExamId == examId, ct));
        }

        using var client = await CandidateOfAsync(examId, options.SessionPin);
        var sections = (await client.GetFromJsonAsync<List<Section>>("/api/candidate/sections", ct))!;
        Assert.Equal(["Reading & Writing", "Listening"], sections.Select(s => s.Title));

        (await client.PostAsync($"/api/candidate/sections/{sections[0].Id}/attempt", null, ct)).EnsureSuccessStatusCode();
        var paper = await client.GetFromJsonAsync<JsonObject>($"/api/candidate/sections/{sections[0].Id}/paper", ct);
        Assert.Equal(7, paper!["parts"]!.AsArray().Count);
    }

    [Fact]
    public async Task Seed_DoesNothingWhenTheDemoExamExists()
    {
        api.SkipIfUnavailable();
        var options = Options();

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);
        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        using var scope = api.Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
        Assert.Equal(1, await db.Exams.CountAsync(e => e.Name == options.ExamName, ct));
    }

    [Fact]
    public async Task Seed_WithResetOnStart_GivesAFreshExam_WithoutTheCandidatesAndWorkOfTheOldOne()
    {
        api.SkipIfUnavailable();
        var options = Options();
        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);
        int firstExamId;
        using (var scope = api.Factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
            var exam = await db.Exams.Include(e => e.Sections).SingleAsync(e => e.Name == options.ExamName, ct);
            firstExamId = exam.Id;
            var (candidateId, _) = await api.AddCandidateAsync(exam.Id, "kq7m-2xpt");
            await api.SubmitSectionAsync(candidateId, exam.Sections.Single(s => s.OrderNo == 1).Id);
        }

        await DemoSeeder.SeedAsync(api.Factory.Services, options with { ResetOnStart = true }, ct);

        using var check = api.Factory.Services.CreateScope();
        var checkDb = check.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
        var fresh = await checkDb.Exams.Include(e => e.Candidates).SingleAsync(e => e.Name == options.ExamName, ct);
        Assert.NotEqual(firstExamId, fresh.Id);
        Assert.Empty(fresh.Candidates);
        Assert.False(await checkDb.Exams.AnyAsync(e => e.Id == firstExamId, ct));
    }

    /// <summary>
    /// Review D4: ResetOnStart used to delete whichever exam bore the demo's name, attempts included. It now removes only
    /// exams the seeder made (<c>exams.is_demo</c>); a real session that happens to share the name is left alone.
    /// </summary>
    [Fact]
    public async Task Seed_WithResetOnStart_NeverTouchesAnExamTheSeederDidNotMake()
    {
        api.SkipIfUnavailable();
        var options = Options();
        var real = await api.CreateCandidateAsync("kq7m-2xpt");
        using (var scope = api.Factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
            var exam = await db.Exams.SingleAsync(e => e.Id == real.ExamId, ct);
            exam.Name = options.ExamName;
            await db.SaveChangesAsync(ct);
        }

        await api.SubmitSectionAsync(real.CandidateId, real.ReadingWritingSectionId);

        await DemoSeeder.SeedAsync(api.Factory.Services, options with { ResetOnStart = true }, ct);

        using var check = api.Factory.Services.CreateScope();
        var checkDb = check.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
        var kept = await checkDb.Exams.SingleAsync(e => e.Name == options.ExamName, ct);
        Assert.Equal(real.ExamId, kept.Id);
        Assert.False(kept.IsDemo);
        Assert.True(await checkDb.Attempts.AnyAsync(a => a.CandidateId == real.CandidateId, ct));
    }

    [Fact]
    public async Task Seed_MarksTheExamsItMakes_AndKeepsOneSomeoneRenamed()
    {
        api.SkipIfUnavailable();
        var options = Options();
        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);
        int firstId;
        using (var scope = api.Factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
            var exam = await db.Exams.SingleAsync(e => e.Name == options.ExamName, ct);
            Assert.True(exam.IsDemo);
            firstId = exam.Id;
            exam.Name = $"Renamed {Guid.NewGuid():N}";
            await db.SaveChangesAsync(ct);
        }

        // A renamed demo exam may hold candidates someone entered: the reset leaves it and makes the demo exam again.
        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);
        await DemoSeeder.SeedAsync(api.Factory.Services, options with { ResetOnStart = true }, ct);

        using var check = api.Factory.Services.CreateScope();
        var checkDb = check.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
        Assert.True(await checkDb.Exams.AnyAsync(e => e.Id == firstId, ct));
        var fresh = await checkDb.Exams.SingleAsync(e => e.Name == options.ExamName, ct);
        Assert.True(fresh.IsDemo);
    }

    /// <summary>Review B12: a demo exam that cannot be built is logged; it must not stop the API from starting.</summary>
    [Fact]
    public async Task Seed_WhenADemoSampleIsInvalid_LogsAndReturns_AndStillSeedsTheOtherExam()
    {
        api.SkipIfUnavailable();
        var folder = Directory.CreateTempSubdirectory("demo-bad-").FullName;
        await File.WriteAllTextAsync(Path.Combine(folder, "paper.json"), "{ not json", ct);
        var samples = Path.Combine(AppContext.BaseDirectory, "Samples");
        var options = Options() with
        {
            ReadingWritingFolder = folder,
            B1 = new DemoB1Options
            {
                Enabled = true,
                ExamName = $"Demo B1 {Guid.NewGuid():N}",
                Reading = new() { Folder = Path.Combine(samples, "b1-pfs-reading") },
            },
        };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        using var scope = api.Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
        Assert.False(await db.Exams.AnyAsync(e => e.Name == options.ExamName, ct));
        Assert.True(await db.Exams.AnyAsync(e => e.Name == options.B1.ExamName, ct));
    }

    [Fact]
    public async Task Seed_WithSecondSourcePapers_GivesEachSectionAMixBySeat_AndResetRemovesIt()
    {
        api.SkipIfUnavailable();
        var samples = Path.Combine(AppContext.BaseDirectory, "Samples");
        var options = Options() with
        {
            SecondReadingWritingFolder = Path.Combine(samples, "a2-key-fs-reading-writing"),
            SecondListeningFolder = Path.Combine(samples, "a2-key-fs-listening"),
            SeatsPerRow = 4,
        };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        List<int> mixIds;
        using (var scope = api.Factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
            var exam = await db.Exams.Include(e => e.Sections).SingleAsync(e => e.Name == options.ExamName, ct);
            Assert.Equal(4, exam.SeatsPerRow);
            Assert.All(exam.Sections, s => Assert.NotNull(s.PaperMixId));
            mixIds = exam.Sections.Select(s => s.PaperMixId!.Value).ToList();
            Assert.Equal(8, await db.TestPapers.CountAsync(p => p.PaperMixId != null && mixIds.Contains(p.PaperMixId.Value), ct));
        }

        await DemoSeeder.SeedAsync(api.Factory.Services, options with { ResetOnStart = true }, ct);

        using var check = api.Factory.Services.CreateScope();
        var checkDb = check.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
        Assert.False(await checkDb.PaperMixes.AnyAsync(m => mixIds.Contains(m.Id), ct));
        Assert.Equal(2, await checkDb.ExamSections.CountAsync(s => s.Exam!.Name == options.ExamName && s.PaperMixId != null, ct));
    }

    [Fact]
    public async Task Seed_WithB1_OpensAThreeSectionB1Exam_MixedBySeat()
    {
        api.SkipIfUnavailable();
        var samples = Path.Combine(AppContext.BaseDirectory, "Samples");
        var options = Options() with
        {
            SeatsPerRow = 4,
            B1 = new DemoB1Options
            {
                Enabled = true,
                ExamName = $"Demo B1 {Guid.NewGuid():N}",
                Reading = new() { SecondFolder = Path.Combine(samples, "b1-pfs-reading") },
                Writing = new() { SecondFolder = Path.Combine(samples, "b1-pfs-writing") },
                Listening = new() { SecondFolder = Path.Combine(samples, "b1-pfs-listening") },
            },
        };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        using (var scope = api.Factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
            var exam = await db.Exams.Include(e => e.Sections).SingleAsync(e => e.Name == options.B1.ExamName, ct);
            Assert.Equal(3, exam.Sections.Count);
            Assert.All(exam.Sections, s => Assert.NotNull(s.PaperMixId));
        }

        using var client = await CandidateOfAsync(await ExamIdAsync(options.B1.ExamName), options.SessionPin);
        var sections = (await client.GetFromJsonAsync<List<Section>>("/api/candidate/sections", ct))!;
        Assert.Equal(["Reading", "Writing", "Listening"], sections.Select(s => s.Title));
    }

    [Fact]
    public void Options_ResolveEveryFolderAgainstTheContentRoot()
    {
        var root = Path.Combine(Path.GetTempPath(), "api");
        var options = new DemoOptions
        {
            SamplesRoot = "samples",
            SecondListeningFolder = "second",
            B1 = new DemoB1Options { Writing = new() { Folder = "w", SecondFolder = "w2" } },
        }.WithFoldersUnder(root);

        Assert.Equal(Path.Combine(root, "second"), options.SecondListeningFolder);
        Assert.Equal(Path.Combine(root, "w2"), options.B1.Writing.SecondFolder);
        Assert.Null(options.ReadingWritingFolder);
    }

    [Fact]
    public async Task Seed_UsesTheReadingWritingFolderWhenItExists()
    {
        api.SkipIfUnavailable();
        var folder = Directory.CreateTempSubdirectory("demo-rw-").FullName;
        var sample = Path.Combine(AppContext.BaseDirectory, "Samples", "a2-key-fs-reading-writing", "paper.json");
        var paper = JsonNode.Parse(await File.ReadAllTextAsync(sample, ct))!;
        paper["title"] = "Converted paper";
        await File.WriteAllTextAsync(Path.Combine(folder, "paper.json"), paper.ToJsonString(), ct);
        var options = Options() with { ReadingWritingFolder = folder };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        Assert.Equal("Converted paper", await ReadingWritingTitleAsync(options.ExamName));
    }

    [Fact]
    public async Task Seed_FallsBackToTheSampleWhenTheReadingWritingFolderIsMissing()
    {
        api.SkipIfUnavailable();
        var options = Options() with { ReadingWritingFolder = Path.Combine(Path.GetTempPath(), $"missing-{Guid.NewGuid():N}") };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        Assert.StartsWith("A2 Key for Schools – Victory sample test 1", await ReadingWritingTitleAsync(options.ExamName));
    }

    [Fact]
    public async Task Seed_UsesTheListeningFolderWhenItExists()
    {
        api.SkipIfUnavailable();
        var folder = Directory.CreateTempSubdirectory("demo-l-").FullName;
        var sample = Path.Combine(AppContext.BaseDirectory, "Samples", "a2-key-fs-listening", "paper.json");
        var paper = JsonNode.Parse(await File.ReadAllTextAsync(sample, ct))!;
        paper["title"] = "Converted listening";
        await File.WriteAllTextAsync(Path.Combine(folder, "paper.json"), paper.ToJsonString(), ct);
        var options = Options() with { ListeningFolder = folder };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        Assert.Equal("Converted listening", await SectionTitleAsync(options.ExamName, 2));
    }

    private Task<string> ReadingWritingTitleAsync(string examName) => SectionTitleAsync(examName, 1);

    private async Task<string> SectionTitleAsync(string examName, int orderNo)
    {
        using var scope = api.Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
        return await db.ExamSections
            .Where(s => s.Exam!.Name == examName && s.OrderNo == orderNo)
            .Select(s => s.TestPaper!.Title)
            .SingleAsync(ct);
    }

    [Fact]
    public async Task Seed_CreatesADemoInvigilatorWhoSeesTheDemoExam()
    {
        api.SkipIfUnavailable();
        var username = $"invdemo{Guid.NewGuid():N}"[..14];
        var options = Options() with { InvigilatorUsername = username, InvigilatorPassword = "demo-invig-1" };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);
        await DemoSeeder.SeedAsync(api.Factory.Services, options with { ResetOnStart = true }, ct);

        using var client = await api.StaffClientAsync(username, "demo-invig-1");
        var exams = await client.GetFromJsonAsync<List<JsonObject>>("/api/staff/exams", ct);
        Assert.Equal([options.ExamName], exams!.Select(e => (string)e["name"]!));
    }

    [Fact]
    public async Task Seed_CreatesADemoAdministratorWhoCanSignIn()
    {
        api.SkipIfUnavailable();
        var username = $"admdemo{Guid.NewGuid():N}"[..14];
        var options = Options() with { AdminUsername = username, AdminPassword = "123456" };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);
        await DemoSeeder.SeedAsync(api.Factory.Services, options with { ResetOnStart = true }, ct);

        using var client = await api.StaffClientAsync(username, "123456");
        var me = await client.GetFromJsonAsync<JsonObject>("/api/staff/auth/me", ct);
        Assert.Equal("Admin", (string)me!["role"]!);
        Assert.Equal("Administrator", (string)me["fullName"]!);
    }

    /// <summary>The demo logins are public: an existing demo account gets its configured password and name back on start.</summary>
    [Fact]
    public async Task Seed_GivesAnExistingDemoAccountItsConfiguredPasswordAndName_SigningItOutOnlyWhenThePasswordChanges()
    {
        api.SkipIfUnavailable();
        var username = $"invdemo{Guid.NewGuid():N}"[..14];
        var options = Options() with { InvigilatorUsername = username, InvigilatorPassword = "old-pass-77" };
        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);
        using var oldSession = await api.StaffClientAsync(username, "old-pass-77");
        using (var scope = api.Factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
            (await db.Users.SingleAsync(u => u.Username == username, ct)).FullName = "Renamed";
            await db.SaveChangesAsync(ct);
        }

        await DemoSeeder.SeedAsync(api.Factory.Services, options with { InvigilatorPassword = "123456" }, ct);
        var stamp = await StampAsync(username);
        await DemoSeeder.SeedAsync(api.Factory.Services, options with { InvigilatorPassword = "123456" }, ct);

        Assert.Equal(HttpStatusCode.Unauthorized, (await oldSession.GetAsync("/api/staff/auth/me", ct)).StatusCode);
        using var client = await api.StaffClientAsync(username, "123456");
        Assert.Equal("Invigilator", (string)(await client.GetFromJsonAsync<JsonObject>("/api/staff/auth/me", ct))!["fullName"]!);
        Assert.Equal(stamp, await StampAsync(username));
    }

    private async Task<Guid> StampAsync(string username)
    {
        using var scope = api.Factory.Services.CreateScope();
        return await scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>().Users.Where(u => u.Username == username).Select(u => u.SecurityStamp).SingleAsync(ct);
    }

    [Fact]
    public async Task Seed_CreatesASecondAdmin_AManagerOfEveryArea_AndAnExaminerOfTheDemoExam()
    {
        api.SkipIfUnavailable();
        var suffix = Guid.NewGuid().ToString("N")[..8];
        var options = Options() with
        {
            SecondAdminUsername = $"adm2{suffix}", SecondAdminPassword = "123456",
            ManagerUsername = $"mgr{suffix}", ManagerPassword = "123456",
            ExaminerUsername = $"exm{suffix}", ExaminerPassword = "123456",
        };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        using var secondAdmin = await api.StaffClientAsync(options.SecondAdminUsername, "123456");
        using var manager = await api.StaffClientAsync(options.ManagerUsername, "123456");
        using var examiner = await api.StaffClientAsync(options.ExaminerUsername, "123456");
        Assert.Equal("Admin", (string)(await secondAdmin.GetFromJsonAsync<JsonObject>("/api/staff/auth/me", ct))!["role"]!);
        var managerAreas = (await manager.GetFromJsonAsync<JsonObject>("/api/staff/auth/me", ct))!["areas"]!.AsArray().Select(a => (string)a!);
        Assert.Equal(["Papers", "Exams", "Candidates", "Centre"], managerAreas);
        // VE-73: the examiner marks scripts by code and no longer opens sessions; the demo exam has them as its examiner.
        var examinerExams = await examiner.GetFromJsonAsync<List<JsonObject>>("/api/staff/exams", ct);
        Assert.Empty(examinerExams!);
        Assert.Equal(HttpStatusCode.OK, (await examiner.GetAsync("/api/staff/marking", ct)).StatusCode);
    }

    [Fact]
    public async Task Seed_DoesNothingWhenDisabled()
    {
        api.SkipIfUnavailable();
        var options = Options() with { Enabled = false };

        await DemoSeeder.SeedAsync(api.Factory.Services, options, ct);

        using var scope = api.Factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<ExamPrepDbContext>();
        Assert.False(await db.Exams.AnyAsync(e => e.Name == options.ExamName, ct));
    }
}
