import { useState, useEffect, useRef } from "react";
import { voiceApi } from "../services/api";

export default function VoicePage() {
  const [text, setText] = useState("");
  const [model, setModel] = useState("tts_models/en/ljspeech/tacotron2-DDC");
  const [speed, setSpeed] = useState(1.0);
  const [filename, setFilename] = useState("narration");
  const [models, setModels] = useState([]);
  const [audioFiles, setAudioFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [playing, setPlaying] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    voiceApi.listModels().then((r) => setModels(r.data.models || [])).catch(() => {});
    loadAudioFiles();
  }, []);

  const loadAudioFiles = async () => {
    try {
      const { data } = await voiceApi.list();
      setAudioFiles(data.audio || []);
    } catch {}
  };

  const synthesize = async () => {
    if (!text.trim()) { setError("Text is required"); return; }
    setError(null);
    setLoading(true);
    setResult(null);
    try {
      const { data } = await voiceApi.synthesize({ text, model_name: model, speed, output_filename: filename });
      setResult(data);
      loadAudioFiles();
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  const playAudio = (fileUrl) => {
    const url = `http://localhost:8000${fileUrl}`;
    if (playing === url) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    if (audioRef.current) {
      audioRef.current.src = url;
      audioRef.current.play();
      setPlaying(url);
    }
  };

  return (
    <div style={styles.container}>
      <audio ref={audioRef} onEnded={() => setPlaying(null)} style={{ display: "none" }} />
      <h1 style={styles.heading}>Voice Synthesis</h1>
      <p style={styles.sub}>Generate narration using local Coqui TTS</p>

      <div style={styles.form}>
        <label style={styles.label}>Text to Speak</label>
        <textarea
          style={{ ...styles.input, height: 120, resize: "vertical" }}
          placeholder="Enter the narration text..."
          value={text}
          onChange={(e) => setText(e.target.value)}
        />

        <div style={styles.row}>
          <div style={{ flex: 2 }}>
            <label style={styles.label}>TTS Model</label>
            <select style={styles.input} value={model} onChange={(e) => setModel(e.target.value)}>
              {models.length > 0
                ? models.map((m) => <option key={m}>{m}</option>)
                : <option>{model}</option>}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Speed ({speed}x)</label>
            <input type="range" min="0.5" max="2.0" step="0.1" value={speed}
              onChange={(e) => setSpeed(parseFloat(e.target.value))}
              style={{ width: "100%", marginTop: "0.5rem" }} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Output Name</label>
            <input style={styles.input} value={filename} onChange={(e) => setFilename(e.target.value)} />
          </div>
        </div>

        {error && <p style={styles.error}>{error}</p>}
        <button style={{ ...styles.btn, marginTop: "1rem" }} onClick={synthesize} disabled={loading}>
          {loading ? "Synthesizing (may take 30s)..." : "Synthesize Voice"}
        </button>
      </div>

      {result && (
        <div style={styles.resultCard}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div>
              <p style={{ color: "#4ade80", fontWeight: 600 }}>Synthesis complete</p>
              <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>{result.filename} — {result.size_kb} KB</p>
            </div>
            <button style={styles.btn} onClick={() => playAudio(result.url)}>
              {playing === `http://localhost:8000${result.url}` ? "Pause" : "Play"}
            </button>
          </div>
        </div>
      )}

      {audioFiles.length > 0 && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Saved Audio Files</h2>
          <div style={styles.list}>
            {audioFiles.map((f) => (
              <div key={f.filename} style={styles.listItem}>
                <div>
                  <p style={{ color: "#e2e8f0", fontSize: "0.9rem" }}>{f.filename}</p>
                  <p style={{ color: "#64748b", fontSize: "0.8rem" }}>{f.size_kb} KB</p>
                </div>
                <div style={{ display: "flex", gap: "0.5rem" }}>
                  <button style={styles.smallBtn} onClick={() => playAudio(f.url)}>
                    {playing === `http://localhost:8000${f.url}` ? "Pause" : "Play"}
                  </button>
                  <a href={`http://localhost:8000${f.url}`} download style={styles.smallBtn}>
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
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
  label: { display: "block", color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.4rem", marginTop: "0.75rem" },
  input: { width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "0.6rem 0.8rem", color: "#e2e8f0", fontSize: "0.95rem", outline: "none" },
  row: { display: "flex", gap: "1rem", alignItems: "flex-end" },
  btn: { background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "0.6rem 1.25rem", cursor: "pointer", fontWeight: 600, textDecoration: "none", display: "inline-block" },
  smallBtn: { background: "#334155", color: "#e2e8f0", border: "none", borderRadius: 6, padding: "0.4rem 0.9rem", cursor: "pointer", fontSize: "0.85rem", textDecoration: "none", display: "inline-block" },
  error: { color: "#f87171", fontSize: "0.85rem", marginTop: "0.5rem" },
  resultCard: { background: "#1e293b", borderRadius: 12, padding: "1.25rem", marginBottom: "1.5rem", border: "1px solid #166534" },
  section: { marginTop: "2rem" },
  sectionTitle: { fontSize: "1.1rem", fontWeight: 600, color: "#cbd5e1", marginBottom: "1rem" },
  list: { display: "flex", flexDirection: "column", gap: "0.75rem" },
  listItem: { background: "#1e293b", borderRadius: 10, padding: "1rem 1.25rem", display: "flex", alignItems: "center", justifyContent: "space-between" },
};
