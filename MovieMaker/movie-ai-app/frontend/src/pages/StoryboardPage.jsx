import { useState } from "react";
import { storyboardApi } from "../services/api";

const STYLES = ["Cinematic Realism", "Anime", "Noir", "Watercolor", "Sketch"];
const SHOTS = ["Wide / Establishing", "Medium Shot", "Close-Up", "Over-the-Shoulder", "Low Angle", "High Angle"];

export default function StoryboardPage() {
  const [mode, setMode] = useState("single");
  const [single, setSingle] = useState({ scene_description: "", style: "Cinematic Realism", shot_type: "Wide / Establishing", scene_index: 0 });
  const [batchText, setBatchText] = useState("");
  const [batchStyle, setBatchStyle] = useState("Cinematic Realism");
  const [loading, setLoading] = useState(false);
  const [frames, setFrames] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);

  const generateSingle = async () => {
    if (!single.scene_description) { setError("Scene description required"); return; }
    setError(null);
    setLoading(true);
    try {
      const { data } = await storyboardApi.generate(single);
      setFrames([data]);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  const generateBatch = async () => {
    const lines = batchText.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) { setError("Enter at least one scene description"); return; }
    setError(null);
    setLoading(true);
    try {
      const scenes = lines.map((desc, i) => ({
        scene_description: desc, style: batchStyle, shot_type: SHOTS[0], scene_index: i,
      }));
      const { data } = await storyboardApi.batch(scenes);
      setFrames(data.frames);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  };

  const loadAll = async () => {
    setLoading(true);
    try {
      const { data } = await storyboardApi.list();
      setFrames(data.frames.map((f) => ({ ...f, url: `http://localhost:8000${f.url}` })));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Storyboard Generator</h1>
      <p style={styles.sub}>Generate visual storyboard frames using local Stable Diffusion</p>

      <div style={styles.tabs}>
        {["single", "batch", "gallery"].map((m) => (
          <button key={m} style={{ ...styles.tab, ...(mode === m ? styles.activeTab : {}) }} onClick={() => setMode(m)}>
            {m.charAt(0).toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>

      <div style={styles.panel}>
        {mode === "single" && (
          <>
            <label style={styles.label}>Scene Description</label>
            <textarea
              style={{ ...styles.input, height: 80 }}
              placeholder="Describe the scene visually..."
              value={single.scene_description}
              onChange={(e) => setSingle({ ...single, scene_description: e.target.value })}
            />
            <div style={styles.row}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Visual Style</label>
                <select style={styles.input} value={single.style} onChange={(e) => setSingle({ ...single, style: e.target.value })}>
                  {STYLES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Shot Type</label>
                <select style={styles.input} value={single.shot_type} onChange={(e) => setSingle({ ...single, shot_type: e.target.value })}>
                  {SHOTS.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div style={{ width: 100 }}>
                <label style={styles.label}>Scene #</label>
                <input style={styles.input} type="number" min={0} value={single.scene_index}
                  onChange={(e) => setSingle({ ...single, scene_index: parseInt(e.target.value) || 0 })} />
              </div>
            </div>
            {error && <p style={styles.error}>{error}</p>}
            <button style={{ ...styles.btn, marginTop: "1rem" }} onClick={generateSingle} disabled={loading}>
              {loading ? "Generating (this may take a minute)..." : "Generate Frame"}
            </button>
          </>
        )}

        {mode === "batch" && (
          <>
            <label style={styles.label}>Scene Descriptions (one per line)</label>
            <textarea
              style={{ ...styles.input, height: 140, fontFamily: "monospace" }}
              placeholder={"A dark alley at night, rain falling\nA hero stands on a rooftop at sunrise\nClose-up of hands opening an envelope"}
              value={batchText}
              onChange={(e) => setBatchText(e.target.value)}
            />
            <div style={styles.row}>
              <div style={{ flex: 1 }}>
                <label style={styles.label}>Style for all</label>
                <select style={styles.input} value={batchStyle} onChange={(e) => setBatchStyle(e.target.value)}>
                  {STYLES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            {error && <p style={styles.error}>{error}</p>}
            <button style={{ ...styles.btn, marginTop: "1rem" }} onClick={generateBatch} disabled={loading}>
              {loading ? "Generating batch..." : "Generate All Frames"}
            </button>
          </>
        )}

        {mode === "gallery" && (
          <>
            <button style={styles.btn} onClick={loadAll} disabled={loading}>
              {loading ? "Loading..." : "Load All Storyboard Frames"}
            </button>
            {error && <p style={styles.error}>{error}</p>}
          </>
        )}
      </div>

      {frames.length > 0 && (
        <div style={styles.grid}>
          {frames.map((f, i) => (
            <div key={i} style={styles.card} onClick={() => setSelected(f)}>
              <img
                src={f.url ? (f.url.startsWith("http") ? f.url : `http://localhost:8000${f.url}`) : ""}
                alt={`Scene ${f.scene_index}`}
                style={styles.img}
                onError={(e) => { e.target.style.display = "none"; }}
              />
              <div style={styles.cardLabel}>Scene {f.scene_index + 1}</div>
            </div>
          ))}
        </div>
      )}

      {selected && (
        <div style={styles.lightbox} onClick={() => setSelected(null)}>
          <div style={styles.lightboxInner} onClick={(e) => e.stopPropagation()}>
            <img src={selected.url?.startsWith("http") ? selected.url : `http://localhost:8000${selected.url}`}
              alt="" style={{ maxWidth: "100%", maxHeight: "80vh", borderRadius: 8 }} />
            <p style={{ color: "#94a3b8", marginTop: "0.5rem", fontSize: "0.85rem" }}>
              Scene {selected.scene_index + 1} — {selected.style} — {selected.shot_type}
            </p>
            <button style={{ ...styles.btn, marginTop: "1rem" }} onClick={() => setSelected(null)}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  container: { padding: "2rem", maxWidth: 1100, margin: "0 auto" },
  heading: { fontSize: "1.75rem", fontWeight: 700, color: "#f1f5f9", marginBottom: "0.25rem" },
  sub: { color: "#94a3b8", marginBottom: "1.5rem" },
  tabs: { display: "flex", gap: "0.5rem", marginBottom: "1.5rem" },
  tab: { background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "0.5rem 1.25rem", color: "#94a3b8", cursor: "pointer" },
  activeTab: { background: "#7c3aed", border: "1px solid #7c3aed", color: "#fff" },
  panel: { background: "#1e293b", borderRadius: 12, padding: "1.5rem", marginBottom: "1.5rem" },
  label: { display: "block", color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.4rem", marginTop: "0.75rem" },
  input: { width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "0.6rem 0.8rem", color: "#e2e8f0", fontSize: "0.95rem", outline: "none" },
  row: { display: "flex", gap: "1rem", alignItems: "flex-end" },
  btn: { background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "0.65rem 1.5rem", cursor: "pointer", fontWeight: 600 },
  error: { color: "#f87171", fontSize: "0.85rem", marginTop: "0.5rem" },
  grid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(240px, 1fr))", gap: "1rem" },
  card: { background: "#1e293b", borderRadius: 10, overflow: "hidden", cursor: "pointer", transition: "transform 0.15s" },
  img: { width: "100%", aspectRatio: "16/9", objectFit: "cover", display: "block", background: "#0f172a" },
  cardLabel: { padding: "0.6rem 0.75rem", color: "#94a3b8", fontSize: "0.85rem" },
  lightbox: { position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000 },
  lightboxInner: { background: "#1e293b", borderRadius: 12, padding: "1.5rem", maxWidth: "90vw", textAlign: "center" },
};
