using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net.Http.Json;

namespace NyayaVerse.CourtIntegrationService.API.Controllers;

[ApiController]
[Route("api/v1/courts")]
[Authorize]
[Produces("application/json")]
public class CourtIntegrationController(
    IECourtsApiService eCourtsService,
    ILogger<CourtIntegrationController> logger) : ControllerBase
{
    /// <summary>Search for a case by CNR number on eCourts</summary>
    [HttpGet("case/{cnrNumber}")]
    [ProducesResponseType(typeof(CaseDetails), 200)]
    public async Task<IActionResult> GetCaseDetails(string cnrNumber, CancellationToken ct)
    {
        var caseDetails = await eCourtsService.GetCaseDetailsByCnrAsync(cnrNumber, ct);
        return caseDetails is not null ? Ok(caseDetails) : NotFound($"Case {cnrNumber} not found.");
    }

    /// <summary>Get upcoming hearings for a case</summary>
    [HttpGet("case/{cnrNumber}/hearings")]
    [ProducesResponseType(typeof(IList<Hearing>), 200)]
    public async Task<IActionResult> GetHearings(string cnrNumber, CancellationToken ct)
    {
        var hearings = await eCourtsService.GetCaseHearingsAsync(cnrNumber, ct);
        return Ok(hearings);
    }

    /// <summary>Get list of all High Courts and District Courts</summary>
    [HttpGet("list")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(IList<CourtInfo>), 200)]
    public async Task<IActionResult> GetCourts([FromQuery] string? state, CancellationToken ct)
    {
        var courts = await eCourtsService.GetCourtListAsync(state, ct);
        return Ok(courts);
    }

    /// <summary>Get cause list for a specific court and date</summary>
    [HttpGet("{courtId}/causelist")]
    [ProducesResponseType(typeof(CauseList), 200)]
    public async Task<IActionResult> GetCauseList(
        string courtId,
        [FromQuery] DateOnly? date = null,
        CancellationToken ct = default)
    {
        var causeList = await eCourtsService.GetCauseListAsync(courtId, date ?? DateOnly.FromDateTime(DateTime.Today), ct);
        return Ok(causeList);
    }

    /// <summary>Search Supreme Court orders and judgments</summary>
    [HttpGet("supreme-court/search")]
    [ProducesResponseType(typeof(IList<ScJudgment>), 200)]
    public async Task<IActionResult> SearchSupremeCourtJudgments(
        [FromQuery] string q,
        [FromQuery] int year = 0,
        [FromQuery] string? bench = null,
        [FromQuery] int page = 1,
        CancellationToken ct = default)
    {
        var results = await eCourtsService.SearchSupremeCourtJudgmentsAsync(q, year, bench, page, ct);
        return Ok(results);
    }
}

public interface IECourtsApiService
{
    Task<CaseDetails?> GetCaseDetailsByCnrAsync(string cnrNumber, CancellationToken ct);
    Task<IList<Hearing>> GetCaseHearingsAsync(string cnrNumber, CancellationToken ct);
    Task<IList<CourtInfo>> GetCourtListAsync(string? state, CancellationToken ct);
    Task<CauseList> GetCauseListAsync(string courtId, DateOnly date, CancellationToken ct);
    Task<IList<ScJudgment>> SearchSupremeCourtJudgmentsAsync(string query, int year, string? bench, int page, CancellationToken ct);
}

public class ECourtsApiService(HttpClient httpClient, ILogger<ECourtsApiService> logger) : IECourtsApiService
{
    public async Task<CaseDetails?> GetCaseDetailsByCnrAsync(string cnrNumber, CancellationToken ct)
    {
        // eCourts API integration (https://services.ecourts.gov.in)
        try
        {
            var response = await httpClient.GetFromJsonAsync<CaseDetails>(
                $"/case/cnr/{cnrNumber}", ct);
            return response;
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to fetch case {CNR} from eCourts API", cnrNumber);
            return null;
        }
    }

    public async Task<IList<Hearing>> GetCaseHearingsAsync(string cnrNumber, CancellationToken ct) =>
        await httpClient.GetFromJsonAsync<List<Hearing>>($"/case/{cnrNumber}/hearings", ct) ?? [];

    public async Task<IList<CourtInfo>> GetCourtListAsync(string? state, CancellationToken ct)
    {
        var url = string.IsNullOrEmpty(state) ? "/courts" : $"/courts?state={Uri.EscapeDataString(state)}";
        return await httpClient.GetFromJsonAsync<List<CourtInfo>>(url, ct) ?? [];
    }

    public async Task<CauseList> GetCauseListAsync(string courtId, DateOnly date, CancellationToken ct) =>
        await httpClient.GetFromJsonAsync<CauseList>($"/courts/{courtId}/causelist?date={date:yyyy-MM-dd}", ct)
        ?? new CauseList(courtId, date, []);

    public async Task<IList<ScJudgment>> SearchSupremeCourtJudgmentsAsync(
        string query, int year, string? bench, int page, CancellationToken ct)
    {
        var url = $"/sc/judgments?q={Uri.EscapeDataString(query)}&page={page}";
        if (year > 0) url += $"&year={year}";
        if (bench is not null) url += $"&bench={Uri.EscapeDataString(bench)}";
        return await httpClient.GetFromJsonAsync<List<ScJudgment>>(url, ct) ?? [];
    }
}

public record CaseDetails(string CnrNumber, string CaseType, string CaseNumber, string CourtName, string JudgeName,
    string PetitionerName, string RespondentName, string Status, string? NextHearingDate, string? Disposal);
public record Hearing(DateTime Date, string Purpose, string CourtRoom, string? OrderText);
public record CourtInfo(string CourtId, string CourtName, string CourtType, string State, string District);
public record CauseList(string CourtId, DateOnly Date, IList<CauseListItem> Items);
public record CauseListItem(string CnrNumber, string CaseName, string Time, string CourtRoom);
public record ScJudgment(string CaseName, string Citation, DateTime Date, string Bench, string Outcome, string? PdfUrl);
