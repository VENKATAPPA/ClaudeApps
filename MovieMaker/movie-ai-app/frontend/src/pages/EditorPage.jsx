import { useState, useEffect, useRef } from "react";
import { editorApi } from "../services/api";
import api from "../services/api";

const TRANSITIONS = ["dissolve", "cut", "fade"];
const GRADES = ["teal_orange", "cool_blue", "warm_golden", "desaturated", "none"];
const RESOLUTIONS = ["1080p", "720p", "480p"];

export default function EditorPage() {
  const [clips, setClips] = useState([{ path: "", trim_start: 0, trim_end: "" }]);
  const [voice, setVoice] = useState({ path: "", volume: 1.0 });
  const [music, setMusic] = useState({ path: "", volume: 0.3 });
  const [transition, setTransition] = useState("dissolve");
  const [colorGrade, setColorGrade] = useState("teal_orange");
  const [resolution, setResolution] = useState("720p");
  const [fps, setFps] = useState(24);
  const [outputFilename, setOutputFilename] = useState("final_movie");
  const [subtitles, setSubtitles] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [movies, setMovies] = useState([]);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const pollingRef = useRef({});

  useEffect(() => {
    loadMovies();
  }, []);

  const loadMovies = async () => {
    try {
      const { data } = await editorApi.list();
      setMovies(data.movies || []);
    } catch {}
  };

  const addClip = () => setClips([...clips, { path: "", trim_start: 0, trim_end: "" }]);
  const removeClip = (i) => setClips(clips.filter((_, idx) => idx !== i));
  const updateClip = (i, field, val) => setClips(clips.map((c, idx) => idx === i ? { ...c, [field]: val } : c));

  const addSubtitle = () => setSubtitles([...subtitles, { text: "", start: 0, end: 5 }]);
  const removeSubtitle = (i) => setSubtitles(subtitles.filter((_, idx) => idx !== i));
  const updateSub = (i, field, val) => setSubtitles(subtitles.map((s, idx) => idx === i ? { ...s, [field]: val } : s));

  const assemble = async () => {
    const validClips = clips.filter((c) => c.path.trim());
    if (!validClips.length) { setError("Add at least one clip path"); return; }
    setError(null);
    setSubmitting(true);
    try {
      const payload = {
        clips: validClips.map((c) => ({
          path: c.path,
          trim_start: parseFloat(c.trim_start) || 0,
          trim_end: c.trim_end ? parseFloat(c.trim_end) : null,
        })),
        voice: voice.path ? { path: voice.path, volume: parseFloat(voice.volume) } : null,
        music: music.path ? { path: music.path, volume: parseFloat(music.volume) } : null,
        transition,
        color_grade: colorGrade,
        subtitles: subtitles.map((s) => ({ text: s.text, start: parseFloat(s.start), end: parseFloat(s.end) })),
        resolution,
        fps: parseInt(fps),
        output_filename: outputFilename,
      };
      const { data } = await editorApi.assemble(payload);
      const job = { ...data, status: "processing" };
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
        const { data } = await editorApi.status(jobId);
        setJobs((prev) => prev.map((j) => (j.job_id === jobId ? { ...j, ...data } : j)));
        if (data.status === "complete" || data.status === "error") {
          clearInterval(interval);
          delete pollingRef.current[jobId];
          if (data.status === "complete") loadMovies();
        }
      } catch {}
    }, 4000);
    pollingRef.current[jobId] = interval;
  };

  return (
    <div style={styles.container}>
      <h1 style={styles.heading}>Video Editor</h1>
      <p style={styles.sub}>Assemble clips, add audio, color grade, and export your movie</p>

      <div style={styles.form}>
        <h3 style={styles.sectionTitle}>Video Clips</h3>
        {clips.map((clip, i) => (
          <div key={i} style={styles.clipRow}>
            <input style={{ ...styles.input, flex: 3 }} placeholder="Path to .mp4 file (e.g. output/video/clip_abc.mp4)"
              value={clip.path} onChange={(e) => updateClip(i, "path", e.target.value)} />
            <input style={{ ...styles.input, width: 90 }} type="number" placeholder="Trim start (s)"
              value={clip.trim_start} onChange={(e) => updateClip(i, "trim_start", e.target.value)} />
            <input style={{ ...styles.input, width: 90 }} type="number" placeholder="Trim end (s)"
              value={clip.trim_end} onChange={(e) => updateClip(i, "trim_end", e.target.value)} />
            <button style={styles.removeBtn} onClick={() => removeClip(i)}>✕</button>
          </div>
        ))}
        <button style={styles.addBtn} onClick={addClip}>+ Add Clip</button>

        <h3 style={{ ...styles.sectionTitle, marginTop: "1.5rem" }}>Audio Tracks</h3>
        <div style={styles.row}>
          <div style={{ flex: 3 }}>
            <label style={styles.label}>Voice/Narration Path</label>
            <input style={styles.input} placeholder="output/audio/narration.wav"
              value={voice.path} onChange={(e) => setVoice({ ...voice, path: e.target.value })} />
          </div>
          <div style={{ width: 100 }}>
            <label style={styles.label}>Volume</label>
            <input style={styles.input} type="number" min={0} max={2} step={0.1}
              value={voice.volume} onChange={(e) => setVoice({ ...voice, volume: e.target.value })} />
          </div>
        </div>
        <div style={styles.row}>
          <div style={{ flex: 3 }}>
            <label style={styles.label}>Background Music Path</label>
            <input style={styles.input} placeholder="output/audio/music.wav"
              value={music.path} onChange={(e) => setMusic({ ...music, path: e.target.value })} />
          </div>
          <div style={{ width: 100 }}>
            <label style={styles.label}>Volume</label>
            <input style={styles.input} type="number" min={0} max={2} step={0.1}
              value={music.volume} onChange={(e) => setMusic({ ...music, volume: e.target.value })} />
          </div>
        </div>

        <h3 style={{ ...styles.sectionTitle, marginTop: "1.5rem" }}>Output Settings</h3>
        <div style={styles.row}>
          <div>
            <label style={styles.label}>Transition</label>
            <select style={styles.input} value={transition} onChange={(e) => setTransition(e.target.value)}>
              {TRANSITIONS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label style={styles.label}>Color Grade</label>
            <select style={styles.input} value={colorGrade} onChange={(e) => setColorGrade(e.target.value)}>
              {GRADES.map((g) => <option key={g}>{g}</option>)}
            </select>
          </div>
          <div>
            <label style={styles.label}>Resolution</label>
            <select style={styles.input} value={resolution} onChange={(e) => setResolution(e.target.value)}>
              {RESOLUTIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </div>
          <div style={{ width: 80 }}>
            <label style={styles.label}>FPS</label>
            <input style={styles.input} type="number" min={12} max={60}
              value={fps} onChange={(e) => setFps(e.target.value)} />
          </div>
          <div style={{ flex: 1 }}>
            <label style={styles.label}>Output Filename</label>
            <input style={styles.input} value={outputFilename} onChange={(e) => setOutputFilename(e.target.value)} />
          </div>
        </div>

        <h3 style={{ ...styles.sectionTitle, marginTop: "1.5rem" }}>Subtitles</h3>
        {subtitles.map((sub, i) => (
          <div key={i} style={styles.clipRow}>
            <input style={{ ...styles.input, flex: 3 }} placeholder="Subtitle text"
              value={sub.text} onChange={(e) => updateSub(i, "text", e.target.value)} />
            <input style={{ ...styles.input, width: 90 }} type="number" placeholder="Start (s)"
              value={sub.start} onChange={(e) => updateSub(i, "start", e.target.value)} />
            <input style={{ ...styles.input, width: 90 }} type="number" placeholder="End (s)"
              value={sub.end} onChange={(e) => updateSub(i, "end", e.target.value)} />
            <button style={styles.removeBtn} onClick={() => removeSubtitle(i)}>✕</button>
          </div>
        ))}
        <button style={styles.addBtn} onClick={addSubtitle}>+ Add Subtitle</button>

        {error && <p style={styles.error}>{error}</p>}
        <button style={{ ...styles.btn, marginTop: "1.5rem" }} onClick={assemble} disabled={submitting}>
          {submitting ? "Submitting..." : "Assemble Movie"}
        </button>
      </div>

      {jobs.length > 0 && (
        <div style={styles.section}>
          <h2 style={styles.subheading}>Assembly Jobs</h2>
          {jobs.map((job) => (
            <div key={job.job_id} style={styles.jobCard}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <p style={{ color: "#94a3b8", fontSize: "0.85rem" }}>Job {job.job_id}</p>
                <span style={styles.badge(job.status)}>{job.status}</span>
              </div>
              {job.status === "processing" && <div style={styles.progressBar}><div style={{ ...styles.progressFill, width: "50%" }} /></div>}
              {job.status === "error" && <p style={{ color: "#f87171", fontSize: "0.85rem" }}>{job.error}</p>}
              {job.status === "complete" && (
                <div style={{ marginTop: "0.75rem" }}>
                  <p style={{ color: "#4ade80", marginBottom: "0.5rem" }}>
                    Complete — {job.size_mb} MB
                  </p>
                  <a href={`http://localhost:8000${job.url}`} download style={{ ...styles.btn, padding: "0.4rem 1rem", fontSize: "0.85rem" }}>
                    Download
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {movies.length > 0 && (
        <div style={styles.section}>
          <h2 style={styles.subheading}>Final Movies</h2>
          <div style={styles.movieGrid}>
            {movies.map((m) => (
              <div key={m.filename} style={styles.movieCard}>
                <video controls style={{ width: "100%", borderRadius: "8px 8px 0 0" }}
                  src={`http://localhost:8000${m.url}`} />
                <div style={{ padding: "0.6rem 0.75rem" }}>
                  <p style={{ color: "#e2e8f0", fontSize: "0.9rem" }}>{m.filename}</p>
                  <p style={{ color: "#64748b", fontSize: "0.8rem" }}>{m.size_mb} MB</p>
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
  container: { padding: "2rem", maxWidth: 1100, margin: "0 auto" },
  heading: { fontSize: "1.75rem", fontWeight: 700, color: "#f1f5f9", marginBottom: "0.25rem" },
  sub: { color: "#94a3b8", marginBottom: "1.5rem" },
  subheading: { fontSize: "1.2rem", fontWeight: 600, color: "#cbd5e1", marginBottom: "1rem" },
  form: { background: "#1e293b", borderRadius: 12, padding: "1.5rem", marginBottom: "1.5rem" },
  sectionTitle: { color: "#7c3aed", fontSize: "1rem", fontWeight: 600, marginBottom: "0.75rem" },
  label: { display: "block", color: "#94a3b8", fontSize: "0.8rem", marginBottom: "0.3rem" },
  input: { background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "0.55rem 0.75rem", color: "#e2e8f0", fontSize: "0.9rem", outline: "none" },
  row: { display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end", marginBottom: "0.75rem" },
  clipRow: { display: "flex", gap: "0.5rem", alignItems: "center", marginBottom: "0.5rem" },
  btn: { background: "#7c3aed", color: "#fff", border: "none", borderRadius: 8, padding: "0.65rem 1.5rem", cursor: "pointer", fontWeight: 600, textDecoration: "none", display: "inline-block" },
  addBtn: { background: "#334155", color: "#94a3b8", border: "none", borderRadius: 6, padding: "0.4rem 0.9rem", cursor: "pointer", fontSize: "0.85rem", marginTop: "0.25rem" },
  removeBtn: { background: "#450a0a", color: "#fca5a5", border: "none", borderRadius: 6, padding: "0.4rem 0.6rem", cursor: "pointer" },
  error: { color: "#f87171", fontSize: "0.85rem", marginTop: "0.5rem" },
  section: { marginTop: "2rem" },
  jobCard: { background: "#1e293b", borderRadius: 10, padding: "1rem 1.25rem", marginBottom: "0.75rem" },
  progressBar: { height: 4, background: "#334155", borderRadius: 2, marginTop: "0.5rem", overflow: "hidden" },
  progressFill: { height: "100%", background: "#7c3aed", borderRadius: 2 },
  movieGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "1rem" },
  movieCard: { background: "#1e293b", borderRadius: 10, overflow: "hidden" },
  badge: (status) => ({
    background: status === "complete" ? "#166534" : status === "error" ? "#991b1b" : "#854d0e",
    color: "#fff", borderRadius: 6, padding: "0.2rem 0.6rem", fontSize: "0.8rem", fontWeight: 600,
  }),
};
