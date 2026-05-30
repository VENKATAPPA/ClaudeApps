import { useState } from "react";
import { useStreamingText } from "../hooks/useStreamingText";
import { scriptApi } from "../services/api";

const GENRES = ["Drama", "Thriller", "Comedy", "Romance", "Action", "Horror", "Sci-Fi", "Fantasy", "Documentary"];
const TONES = ["Emotional", "Dark", "Lighthearted", "Suspenseful", "Epic", "Intimate", "Satirical"];

export default function ScriptPage() {
  const [form, setForm] = useState({
    title: "",
    genre: "Drama",
    premise: "",
    tone: "Emotional",
    scene_count: 5,
  });
  const [error, setError] = useState(null);
  const { text, streaming, done, stream, reset } = useStreamingText();

  const handleGenerate = async () => {
    if (!form.title || !form.premise) {
      setError("Title and premise are required.");
      return;
    }
    setError(null);
    reset();
    try {
      await stream(scriptApi.generate(form));
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${form.title || "screenplay"}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Script Generator</h1>
      <p style={styles.sub}>Generate a complete screenplay using local Ollama (llama3)</p>

      <div style={styles.form}>
        <label style={styles.label}>Movie Title</label>
        <input
          style={styles.input}
          placeholder="e.g. The Last Train"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />

        <label style={styles.label}>Premise</label>
        <textarea
          style={{ ...styles.input, height: 80, resize: "vertical" }}
          placeholder="A brief synopsis of your movie..."
          value={form.premise}
          onChange={(e) => setForm({ ...form, premise: e.target.value })}
        />

        <div style={styles.row}>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Genre</label>
            <select style={styles.input} value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })}>
              {GENRES.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Tone</label>
            <select style={styles.input} value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })}>
              {TONES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div style={{ width: 120 }}>
            <label style={styles.label}>Scenes</label>
            <input
              style={styles.input}
              type="number"
              min={1}
              max={20}
              value={form.scene_count}
              onChange={(e) => setForm({ ...form, scene_count: parseInt(e.target.value) || 5 })}
            />
          </div>
        </div>

        {error && <p style={styles.error}>{error}</p>}

        <div style={styles.row}>
          <button style={styles.btn} onClick={handleGenerate} disabled={streaming}>
            {streaming ? "Generating..." : "Generate Screenplay"}
          </button>
          {done && (
            <button style={{ ...styles.btn, background: "#1e40af" }} onClick={handleDownload}>
              Download
            </button>
          )}
          {(text || streaming) && (
            <button style={{ ...styles.btn, background: "#374151" }} onClick={reset}>
              Clear
            </button>
          )}
        </div>
      </div>

      {(text || streaming) && (
        <div style={styles.output}>
          <div style={styles.outputHeader}>
            <span style={styles.outputTitle}>
              {streaming ? "Streaming screenplay..." : `Screenplay — ${text.length} characters`}
            </span>
            {streaming && <span style={styles.cursor}>|</span>}
          </div>
          <pre style={styles.pre}>{text}</pre>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { padding: "2rem", maxWidth: 900, margin: "0 auto" },
  heading: { fontSize: "1.75rem", fontWeight: 700, color: "#f1f5f9", marginBottom: "0.25rem" },
  sub: { color: "#94a3b8", marginBottom: "1.5rem" },
  form: { background: "#1e293b", borderRadius: 12, padding: "1.5rem", marginBottom: "1.5rem" },
  label: { display: "block", color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.4rem", marginTop: "1rem" },
  input: {
    width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8,
    padding: "0.6rem 0.8rem", color: "#e2e8f0", fontSize: "0.95rem", outline: "none",
  },
  row: { display: "flex", gap: "1rem", marginTop: "1rem", alignItems: "flex-end" },
  btn: {
    background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8,
    padding: "0.65rem 1.5rem", cursor: "pointer", fontWeight: 600, fontSize: "0.95rem",
  },
  error: { color: "#f87171", fontSize: "0.85rem", marginTop: "0.5rem" },
  output: { background: "#1e293b", borderRadius: 12, overflow: "hidden" },
  outputHeader: { display: "flex", alignItems: "center", gap: "0.5rem", padding: "1rem 1.5rem", borderBottom: "1px solid #334155" },
  outputTitle: { color: "#94a3b8", fontSize: "0.9rem" },
  cursor: { color: "#7c3aed", animation: "blink 1s step-end infinite" },
  pre: { padding: "1.5rem", color: "#e2e8f0", fontFamily: "'Courier New', monospace", fontSize: "0.88rem", lineHeight: 1.7, whiteSpace: "pre-wrap", overflowY: "auto", maxHeight: 600 },
};
