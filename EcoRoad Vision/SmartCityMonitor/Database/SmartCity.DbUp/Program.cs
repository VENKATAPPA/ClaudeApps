using DbUp;
using DbUp.Engine;
using System.Reflection;

var connectionString = args.FirstOrDefault()
    ?? Environment.GetEnvironmentVariable("ConnectionStrings__DefaultConnection")
    ?? "Server=localhost,1433;Database=SmartCityDB;User Id=sa;Password=SmartCity@2024!;TrustServerCertificate=True;";

Console.WriteLine("SmartCity DbUp Migration Runner");
Console.WriteLine($"Target: {connectionString.Split(';').FirstOrDefault()}");

// ── Ensure database exists ────────────────────────────────────────────────────
EnsureDatabase.For.SqlDatabase(connectionString);

// ── Configure DbUp ────────────────────────────────────────────────────────────
var upgrader = DeployChanges.To
    .SqlDatabase(connectionString)
    .WithScriptsEmbeddedInAssembly(
        Assembly.GetExecutingAssembly(),
        s => s.EndsWith(".sql", StringComparison.OrdinalIgnoreCase))
    .WithTransactionPerScript()
    .WithExecutionTimeout(TimeSpan.FromMinutes(5))
    .LogToConsole()
    .Build();

// ── Check for pending migrations ──────────────────────────────────────────────
var pending = upgrader.GetScriptsToExecute();
if (!pending.Any())
{
    Console.WriteLine("No pending migrations. Database is up to date.");
    return 0;
}

Console.WriteLine($"Found {pending.Count} pending migration(s):");
foreach (var script in pending)
    Console.WriteLine($"  - {script.Name}");

// ── Execute migrations ─────────────────────────────────────────────────────────
var result = upgrader.PerformUpgrade();

if (!result.Successful)
{
    Console.ForegroundColor = ConsoleColor.Red;
    Console.WriteLine($"Migration FAILED: {result.Error.Message}");
    Console.ResetColor();
    return 1;
}

Console.ForegroundColor = ConsoleColor.Green;
Console.WriteLine("Migration completed successfully.");
Console.ResetColor();
return 0;
