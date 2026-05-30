import { NavLink } from "react-router-dom";

const NAV = [
  { path: "/", label: "Pipeline", icon: "⚡" },
  { path: "/script", label: "Script", icon: "📝" },
  { path: "/storyboard", label: "Storyboard", icon: "🎨" },
  { path: "/voice", label: "Voice", icon: "🎙️" },
  { path: "/video", label: "Video Clips", icon: "🎬" },
  { path: "/editor", label: "Editor", icon: "✂️" },
];

export default function Sidebar() {
  return (
    <aside style={styles.sidebar}>
      <div style={styles.brand}>
        <span style={styles.logo}>🎥</span>
        <span style={styles.brandText}>MovieAI</span>
      </div>
      <p style={styles.tagline}>100% Local · No API Keys</p>
      <nav style={styles.nav}>
        {NAV.map(({ path, label, icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === "/"}
            style={({ isActive }) => ({
              ...styles.link,
              ...(isActive ? styles.activeLink : {}),
            })}
          >
            <span style={styles.icon}>{icon}</span>
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div style={styles.footer}>
        <p style={styles.footerText}>Powered by</p>
        <p style={styles.models}>Ollama · SD v1.5 · AnimateDiff · Coqui TTS</p>
      </div>
    </aside>
  );
}

const styles = {
  sidebar: {
    width: 220,
    minHeight: "100vh",
    background: "#0f172a",
    borderRight: "1px solid #1e293b",
    display: "flex",
    flexDirection: "column",
    padding: "1.5rem 0",
    flexShrink: 0,
  },
  brand: { display: "flex", alignItems: "center", gap: "0.5rem", padding: "0 1.25rem", marginBottom: "0.25rem" },
  logo: { fontSize: "1.5rem" },
  brandText: { fontSize: "1.25rem", fontWeight: 700, color: "#f1f5f9" },
  tagline: { color: "#475569", fontSize: "0.75rem", padding: "0 1.25rem", marginBottom: "1.5rem" },
  nav: { display: "flex", flexDirection: "column", gap: "0.25rem", padding: "0 0.75rem", flex: 1 },
  link: {
    display: "flex", alignItems: "center", gap: "0.75rem",
    padding: "0.6rem 0.75rem", borderRadius: 8, color: "#94a3b8",
    textDecoration: "none", fontSize: "0.9rem", fontWeight: 500,
    transition: "background 0.15s, color 0.15s",
  },
  activeLink: { background: "#1e293b", color: "#a78bfa" },
  icon: { fontSize: "1rem", width: 20, textAlign: "center" },
  footer: { padding: "1rem 1.25rem", borderTop: "1px solid #1e293b", marginTop: "auto" },
  footerText: { color: "#475569", fontSize: "0.7rem", marginBottom: "0.2rem" },
  models: { color: "#334155", fontSize: "0.7rem", lineHeight: 1.5 },
};
