namespace NyayaVerse.SharedKernel.Interfaces;

public interface IAIService
{
    Task<string> GenerateAsync(string prompt, AIOptions? options = null, CancellationToken ct = default);
    Task<IAsyncEnumerable<string>> StreamAsync(string prompt, AIOptions? options = null, CancellationToken ct = default);
    Task<float[]> EmbedAsync(string text, CancellationToken ct = default);
    Task<float[][]> EmbedBatchAsync(IEnumerable<string> texts, CancellationToken ct = default);
}

public record AIOptions(
    string? SystemPrompt = null,
    float Temperature = 0.3f,
    int MaxTokens = 4096,
    string? Language = "en",
    bool EnableCitation = true,
    string Model = "gpt-4o"
);
