import { useState } from "react";
import { pipelineApi } from "../services/api";
import { usePipelineJob } from "../hooks/usePipelineJob";

const STEP_LABELS = {
  script: "Screenplay",
  storyboard: "Storyboard",
  voice: "Voiceover",
  video: "Video Clips",
  assembly: "Final Assembly",
  done: "Complete",
  error: "Error",
};

const STEP_ORDER = ["script", "storyboard", "voice", "video", "assembly", "done"];

export default function PipelinePage() {
  const [form, setForm] = useState({
    title: "",
    genre: "Drama",
    premise: "",
    tone: "Emotional",
    scene_count: 3,
    voice_text: "",
  });
  const [jobId, setJobId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const { messages, status, stepsByName } = usePipelineJob(jobId);

  const startPipeline = async () => {
    if (!form.title || !form.premise) { setError("Title and premise are required"); return; }
    setError(null);
    setSubmitting(true);
    try {
      const { data } = await pipelineApi.run(form);
      setJobId(data.job_id);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setJobId(null);
    setForm({ title: "", genre: "Drama", premise: "", tone: "Emotional", scene_count: 3, voice_text: "" });
  };

  const isRunning = status === "running" || status === "connecting";
  const isComplete = status === "complete";

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Full Pipeline</h1>
      <p style={styles.sub}>Run the complete AI pipeline: Script → Storyboard → Voice → Video → Assembly</p>

      {!jobId && (
        <div style={styles.form}>
          <div style={styles.row}>
            <div style={{ flex: 2 }}>
              <label style={styles.label}>Movie Title *</label>
              <input style={styles.input} placeholder="e.g. Echoes of Tomorrow"
                value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={styles.label}>Genre</label>
              <select style={styles.input} value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })}>
                {["Drama", "Thriller", "Comedy", "Romance", "Action", "Horror", "Sci-Fi"].map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </div>
            <div style={{ flex: 1 }}>
              <label style={styles.label}>Tone</label>
              <select style={styles.input} value={form.tone} onChange={(e) => setForm({ ...form, tone: e.target.value })}>
                {["Emotional", "Dark", "Lighthearted", "Suspenseful", "Epic"].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
            <div style={{ width: 100 }}>
              <label style={styles.label}>Scenes</label>
              <input style={styles.input} type="number" min={1} max={8}
                value={form.scene_count} onChange={(e) => setForm({ ...form, scene_count: parseInt(e.target.value) || 3 })} />
            </div>
          </div>

          <label style={styles.label}>Premise *</label>
          <textarea
            style={{ ...styles.input, height: 80, resize: "vertical" }}
            placeholder="What is your movie about?"
            value={form.premise}
            onChange={(e) => setForm({ ...form, premise: e.target.value })}
          />

          <label style={styles.label}>Voice Narration Text (optional — leave blank for auto)</label>
          <input style={styles.input} placeholder="Custom narration, or leave blank to auto-generate"
            value={form.voice_text} onChange={(e) => setForm({ ...form, voice_text: e.target.value })} />

          {error && <p style={styles.error}>{error}</p>}
          <div style={{ marginTop: "1rem", display: "flex", gap: "0.75rem", alignItems: "center" }}>
            <button style={styles.btn} onClick={startPipeline} disabled={submitting}>
              {submitting ? "Starting..." : "Run Full Pipeline"}
            </button>
            <span style={{ color: "#64748b", fontSize: "0.8rem" }}>
              Full pipeline takes 15–60 minutes depending on GPU availability.
            </span>
          </div>
        </div>
      )}

      {jobId && (
        <div style={styles.pipelineView}>
          <div style={styles.pipelineHeader}>
            <div>
              <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>Job ID: {jobId}</p>
              <h2 style={{ color: "#f1f5f9", fontSize: "1.2rem", fontWeight: 700, marginTop: "0.25rem" }}>
                {form.title}
              </h2>
            </div>
            <div style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <StatusPill status={status} />
              {(isComplete || status === "error") && (
                <button style={{ ...styles.btn, background: "#334155" }} onClick={reset}>New Pipeline</button>
              )}
            </div>
          </div>

          <div style={styles.stepsTrack}>
            {STEP_ORDER.map((step, i) => {
              const msg = stepsByName[step];
              const isDone = !!stepsByName[step] && (msg.status === "step_done" || msg.status === "complete");
              const isCurrent = messages.length > 0 && messages[messages.length - 1].step === step;
              const hasFailed = msg?.status === "error" || msg?.status === "warning";
              return (
                <div key={step} style={{ display: "flex", alignItems: "flex-start", gap: "1rem", marginBottom: "1rem" }}>
                  <div style={styles.stepDot(isDone, isCurrent, hasFailed)}>
                    {isDone ? "✓" : isCurrent ? "●" : i + 1}
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ color: isDone ? "#4ade80" : isCurrent ? "#e2e8f0" : "#64748b", fontWeight: isCurrent ? 600 : 400 }}>
                      {STEP_LABELS[step]}
                    </p>
                    {msg && (
                      <p style={{ color: "#64748b", fontSize: "0.82rem", marginTop: "0.2rem" }}>
                        {msg.message}
                      </p>
                    )}
                    {msg?.frame_url && (
                      <img src={`http://localhost:8000${msg.frame_url}`} alt=""
                        style={{ marginTop: "0.5rem", height: 60, borderRadius: 4 }} />
                    )}
                    {msg?.movie_url && (
                      <a href={`http://localhost:8000${msg.movie_url}`} download
                        style={{ ...styles.btn, fontSize: "0.8rem", padding: "0.35rem 0.9rem", marginTop: "0.5rem", display: "inline-block" }}>
                        Download Movie
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={styles.logBox}>
            <p style={{ color: "#64748b", fontSize: "0.8rem", marginBottom: "0.5rem" }}>Live Log</p>
            {messages.map((m, i) => (
              <div key={i} style={{ display: "flex", gap: "0.75rem", marginBottom: "0.25rem" }}>
                <span style={{ color: "#4b5563", fontSize: "0.75rem", whiteSpace: "nowrap" }}>
                  {new Date(m.timestamp).toLocaleTimeString()}
                </span>
                <span style={{ color: m.status === "error" ? "#f87171" : m.status === "warning" ? "#fbbf24" : m.status === "complete" || m.status === "step_done" ? "#4ade80" : "#94a3b8", fontSize: "0.8rem" }}>
                  [{m.step}] {m.message}
                </span>
              </div>
            ))}
            {isRunning && (
              <div style={{ display: "flex", gap: "0.75rem" }}>
                <span style={{ color: "#4b5563", fontSize: "0.75rem" }}>—</span>
                <span style={{ color: "#7c3aed", fontSize: "0.8rem", animation: "pulse 1s infinite" }}>Processing...</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }) {
  const config = {
    idle: { color: "#334155", label: "Idle" },
    connecting: { color: "#1e3a5f", label: "Connecting..." },
    running: { color: "#854d0e", label: "Running" },
    complete: { color: "#166534", label: "Complete" },
    error: { color: "#991b1b", label: "Failed" },
    disconnected: { color: "#374151", label: "Disconnected" },
  };
  const { color, label } = config[status] || config.idle;
  return (
    <span style={{ background: color, color: "#fff", borderRadius: 20, padding: "0.3rem 0.9rem", fontSize: "0.85rem", fontWeight: 600 }}>
      {label}
    </span>
  );
}

const styles = {
  container: { padding: "2rem", maxWidth: 900, margin: "0 auto" },
  heading: { fontSize: "1.75rem", fontWeight: 700, color: "#f1f5f9", marginBottom: "0.25rem" },
  sub: { color: "#94a3b8", marginBottom: "1.5rem" },
  form: { background: "#1e293b", borderRadius: 12, padding: "1.5rem", marginBottom: "1.5rem" },
  label: { display: "block", color: "#94a3b8", fontSize: "0.85rem", marginBottom: "0.4rem", marginTop: "0.75rem" },
  input: { width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "0.6rem 0.8rem", color: "#e2e8f0", fontSize: "0.95rem", outline: "none" },
  row: { display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" },
  btn: { background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "0.65rem 1.5rem", cursor: "pointer", fontWeight: 600, textDecoration: "none" },
  error: { color: "#f87171", fontSize: "0.85rem", marginTop: "0.5rem" },
  pipelineView: { background: "#1e293b", borderRadius: 12, overflow: "hidden" },
  pipelineHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.25rem 1.5rem", borderBottom: "1px solid #334155" },
  stepsTrack: { padding: "1.5rem" },
  stepDot: (done, current, failed) => ({
    width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "0.8rem", fontWeight: 700, flexShrink: 0,
    background: done ? "#166534" : failed ? "#991b1b" : current ? "#7c3aed" : "#334155",
    color: "#fff",
  }),
  logBox: { background: "#0f172a", padding: "1rem 1.5rem", maxHeight: 200, overflowY: "auto", borderTop: "1px solid #334155" },
};
