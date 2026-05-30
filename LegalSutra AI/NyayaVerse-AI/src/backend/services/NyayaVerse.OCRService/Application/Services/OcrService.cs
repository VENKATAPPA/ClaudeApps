using Azure;
using Azure.AI.FormRecognizer.DocumentAnalysis;
using Microsoft.Extensions.Options;

namespace NyayaVerse.OCRService.Application.Services;

public interface IOcrService
{
    Task<OcrResult> ExtractTextAsync(Stream document, string contentType, CancellationToken ct = default);
    Task<LegalDocumentOcrResult> ExtractLegalDocumentAsync(Stream document, string documentType, CancellationToken ct = default);
    Task<SignatureDetectionResult> DetectSignaturesAsync(Stream document, CancellationToken ct = default);
}

public class OcrService(IOptions<AzureFormRecognizerSettings> settings, ILogger<OcrService> logger) : IOcrService
{
    private readonly DocumentAnalysisClient _client = new(
        new Uri(settings.Value.Endpoint),
        new AzureKeyCredential(settings.Value.ApiKey));

    public async Task<OcrResult> ExtractTextAsync(Stream document, string contentType, CancellationToken ct = default)
    {
        logger.LogInformation("Extracting text from document, type: {ContentType}", contentType);

        var operation = await _client.AnalyzeDocumentAsync(
            WaitUntil.Completed,
            "prebuilt-read",
            document,
            cancellationToken: ct);

        var result = operation.Value;
        var pages = new List<PageContent>();

        foreach (var page in result.Pages)
        {
            var lines = page.Lines.Select(l => l.Content).ToList();
            pages.Add(new PageContent(page.PageNumber, string.Join("\n", lines), lines.Count));
        }

        return new OcrResult(
            FullText: string.Join("\n\n", pages.Select(p => p.Text)),
            Pages: pages,
            Language: result.Languages.FirstOrDefault()?.Locale ?? "en",
            Confidence: result.Pages.Average(p => p.Words.Average(w => w.Confidence)),
            WordCount: result.Pages.Sum(p => p.Words.Count)
        );
    }

    public async Task<LegalDocumentOcrResult> ExtractLegalDocumentAsync(
        Stream document, string documentType, CancellationToken ct = default)
    {
        var baseResult = await ExtractTextAsync(document, "application/pdf", ct);

        // Re-analyze for structural extraction
        document.Seek(0, SeekOrigin.Begin);
        var operation = await _client.AnalyzeDocumentAsync(
            WaitUntil.Completed,
            "prebuilt-document",
            document,
            cancellationToken: ct);

        var result = operation.Value;

        var keyValues = result.KeyValuePairs
            .Where(kv => kv.Key is not null)
            .ToDictionary(
                kv => kv.Key.Content,
                kv => kv.Value?.Content ?? "");

        var tables = result.Tables.Select(t => new TableData(
            RowCount: t.RowCount,
            ColumnCount: t.ColumnCount,
            Cells: t.Cells.Select(c => new TableCell(c.RowIndex, c.ColumnIndex, c.Content)).ToList()
        )).ToList();

        var clauses = ExtractClauses(baseResult.FullText, documentType);
        var signatures = await DetectSignaturesAsync(document, ct);

        return new LegalDocumentOcrResult(
            OcrResult: baseResult,
            DocumentType: documentType,
            ExtractedFields: keyValues,
            Tables: tables,
            Clauses: clauses,
            Signatures: signatures,
            IsScanned: baseResult.Confidence < 0.8
        );
    }

    public async Task<SignatureDetectionResult> DetectSignaturesAsync(Stream document, CancellationToken ct = default)
    {
        // Azure Form Recognizer can detect signatures in documents
        try
        {
            document.Seek(0, SeekOrigin.Begin);
            var operation = await _client.AnalyzeDocumentAsync(
                WaitUntil.Completed,
                "prebuilt-document",
                document,
                cancellationToken: ct);

            // Signature detection based on style patterns
            var hasSignature = operation.Value.Styles.Any(s => s.IsHandwritten ?? false);

            return new SignatureDetectionResult(
                HasSignature: hasSignature,
                SignatureCount: hasSignature ? 1 : 0,
                Locations: []
            );
        }
        catch
        {
            return new SignatureDetectionResult(false, 0, []);
        }
    }

    private static IList<ExtractedClause> ExtractClauses(string text, string documentType)
    {
        var clauses = new List<ExtractedClause>();
        var lines = text.Split('\n', StringSplitOptions.RemoveEmptyEntries);

        // Identify numbered clauses/sections
        for (int i = 0; i < lines.Length; i++)
        {
            var line = lines[i].Trim();
            if (System.Text.RegularExpressions.Regex.IsMatch(line, @"^\d+\.|^[a-z]\)|^Section \d+|^Clause \d+"))
            {
                var content = new System.Text.StringBuilder(line);
                while (i + 1 < lines.Length && !System.Text.RegularExpressions.Regex.IsMatch(lines[i + 1].Trim(), @"^\d+\.|^[a-z]\)"))
                {
                    content.Append(" ").Append(lines[++i].Trim());
                    if (content.Length > 500) break;
                }
                clauses.Add(new ExtractedClause(clauses.Count + 1, content.ToString()));
            }
        }

        return clauses;
    }
}

public record OcrResult(string FullText, IList<PageContent> Pages, string Language, double Confidence, int WordCount);
public record PageContent(int PageNumber, string Text, int LineCount);
public record LegalDocumentOcrResult(
    OcrResult OcrResult,
    string DocumentType,
    Dictionary<string, string> ExtractedFields,
    IList<TableData> Tables,
    IList<ExtractedClause> Clauses,
    SignatureDetectionResult Signatures,
    bool IsScanned
);
public record TableData(int RowCount, int ColumnCount, IList<TableCell> Cells);
public record TableCell(int Row, int Column, string Content);
public record ExtractedClause(int Number, string Content);
public record SignatureDetectionResult(bool HasSignature, int SignatureCount, IList<string> Locations);

public class AzureFormRecognizerSettings
{
    public string Endpoint { get; set; } = default!;
    public string ApiKey { get; set; } = default!;
}
