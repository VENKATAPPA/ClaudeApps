import { useState, useEffect, useRef } from "react";
import { videoApi } from "../services/api";

export default function VideoPage() {
  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("blurry, low quality, watermark, text, ugly, distorted");
  const [numFrames, setNumFrames] = useState(16);
  const [fps, setFps] = useState(8);
  const [width, setWidth] = useState(512);
  const [height, setHeight] = useState(288);
  const [jobs, setJobs] = useState([]);
  const [clips, setClips] = useState([]);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const pollingRef = useRef({});

  useEffect(() => {
    loadClips();
  }, []);

  const loadClips = async () => {
    try {
      const { data } = await videoApi.list();
      setClips(data.clips || []);
    } catch {}
  };

  const generate = async () => {
    if (!prompt.trim()) { setError("Prompt is required"); return; }
    setError(null);
    setSubmitting(true);
    try {
      const { data } = await videoApi.generate({
        prompt, negative_prompt: negativePrompt,
        num_frames: numFrames, fps, width, height,
      });
      const job = { ...data, status: "processing", progress: 0, prompt };
      setJobs((prev) => [job, ...prev]);
      pollJob(data.job_id);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const pollJob = (jobId) => {
    const interval = setInterval(async () => {
      try {
        const { data } = await videoApi.status(jobId);
        setJobs((prev) => prev.map((j) => (j.job_id === jobId ? { ...j, ...data } : j)));
        if (data.status === "complete" || data.status === "error") {
          clearInterval(interval);
          delete pollingRef.current[jobId];
          if (data.status === "complete") loadClips();
        }
      } catch {}
    }, 3000);
    pollingRef.current[jobId] = interval;
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Video Clip Generator</h1>
      <p style={styles.sub}>Generate animated video clips using local AnimateDiff (GPU recommended)</p>

      <div style={styles.form}>
        <label style={styles.label}>Scene Prompt</label>
        <textarea
          style={{ ...styles.input, height: 80 }}
          placeholder="Describe the visual scene for the clip..."
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
        />

        <label style={styles.label}>Negative Prompt</label>
        <input style={styles.input} value={negativePrompt} onChange={(e) => setNegativePrompt(e.target.value)} />

        <div style={styles.row}>
          <div>
            <label style={styles.label}>Frames</label>
            <input style={{ ...styles.input, width: 90 }} type="number" min={8} max={64} step={8}
              value={numFrames} onChange={(e) => setNumFrames(parseInt(e.target.value) || 16)} />
          </div>
          <div>
            <label style={styles.label}>FPS</label>
            <input style={{ ...styles.input, width: 80 }} type="number" min={4} max={30}
              value={fps} onChange={(e) => setFps(parseInt(e.target.value) || 8)} />
          </div>
          <div>
            <label style={styles.label}>Width</label>
            <input style={{ ...styles.input, width: 100 }} type="number" step={64}
              value={width} onChange={(e) => setWidth(parseInt(e.target.value) || 512)} />
          </div>
          <div>
            <label style={styles.label}>Height</label>
            <input style={{ ...styles.input, width: 100 }} type="number" step={64}
              value={height} onChange={(e) => setHeight(parseInt(e.target.value) || 288)} />
          </div>
        </div>

        {error && <p style={styles.error}>{error}</p>}
        <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", alignItems: "center" }}>
          <button style={styles.btn} onClick={generate} disabled={submitting}>
            {submitting ? "Submitting..." : "Generate Clip"}
          </button>
          <span style={{ color: "#64748b", fontSize: "0.8rem" }}>
            GPU required for reasonable speed. CPU may take 10–30 min per clip.
          </span>
        </div>
      </div>

      {jobs.length > 0 && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Active Jobs</h2>
          {jobs.map((job) => (
            <div key={job.job_id} style={styles.jobCard}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <p style={{ color: "#e2e8f0", fontWeight: 600, marginBottom: "0.25rem" }}>
                    {job.prompt?.slice(0, 80)}...
                  </p>
                  <p style={{ color: "#64748b", fontSize: "0.8rem" }}>Job ID: {job.job_id}</p>
                </div>
                <StatusBadge status={job.status} />
              </div>
              {job.status === "processing" && <div style={styles.progressBar}><div style={{ ...styles.progressFill, width: "60%" }} /></div>}
              {job.status === "error" && <p style={{ color: "#f87171", fontSize: "0.85rem", marginTop: "0.5rem" }}>{job.error}</p>}
              {job.status === "complete" && job.url && (
                <video controls style={{ marginTop: "0.75rem", maxWidth: "100%", maxHeight: 200, borderRadius: 8 }}
                  src={`http://localhost:8000${job.url}`} />
              )}
            </div>
          ))}
        </div>
      )}

      {clips.length > 0 && (
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Generated Clips</h2>
          <div style={styles.clipGrid}>
            {clips.map((clip) => (
              <div key={clip.job_id} style={styles.clipCard}>
                <video controls style={{ width: "100%", borderRadius: "8px 8px 0 0" }}
                  src={`http://localhost:8000${clip.url}`} />
                <div style={{ padding: "0.6rem 0.75rem" }}>
                  <p style={{ color: "#94a3b8", fontSize: "0.8rem" }}>{clip.filename} — {clip.size_mb} MB</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }) {
  const colors = { processing: "#854d0e", complete: "#166534", error: "#991b1b", idle: "#1e3a5f" };
  const labels = { processing: "Processing", complete: "Complete", error: "Failed", idle: "Idle" };
  return (
    <span style={{ background: colors[status] || "#334155", color: "#fff", borderRadius: 6, padding: "0.2rem 0.6rem", fontSize: "0.8rem", fontWeight: 600 }}>
      {labels[status] || status}
    </span>
  );
}

const styles = {
  container: { padding: "2rem", maxWidth: 1000, margin: "0 auto" },
  heading: { fontSize: "1.75rem", fontWeight: 700, color: "#f1f5f9", marginBottom: "0.25rem" },
  sub: { color: "#94a3b8", marginBottom: "1.5rem" },
  form: { background: "#1e293b", borderRadius: 12, padding: "1.5rem", marginBottom: "1.5rem" },
  label: { display: "block", color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.4rem", marginTop: "0.75rem" },
  input: { background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "0.6rem 0.8rem", color: "#e2e8f0", fontSize: "0.95rem", outline: "none", width: "100%" },
  row: { display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" },
  btn: { background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "0.65rem 1.5rem", cursor: "pointer", fontWeight: 600 },
  error: { color: "#f87171", fontSize: "0.85rem", marginTop: "0.5rem" },
  section: { marginTop: "2rem" },
  sectionTitle: { fontSize: "1.1rem", fontWeight: 600, color: "#cbd5e1", marginBottom: "1rem" },
  jobCard: { background: "#1e293b", borderRadius: 10, padding: "1rem 1.25rem", marginBottom: "0.75rem" },
  progressBar: { height: 4, background: "#334155", borderRadius: 2, marginTop: "0.75rem", overflow: "hidden" },
  progressFill: { height: "100%", background: "#7c3aed", borderRadius: 2, animation: "pulse 1.5s ease-in-out infinite" },
  clipGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1rem" },
  clipCard: { background: "#1e293b", borderRadius: 10, overflow: "hidden" },
};
