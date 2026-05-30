import { useState, useRef, useEffect } from "react";

export default function Timeline({ clips = [], onReorder, onRemove }) {
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const listRef = useRef(null);

  const handleDragStart = (i) => setDragging(i);
  const handleDragOver = (e, i) => { e.preventDefault(); setDragOver(i); };
  const handleDrop = (i) => {
    if (dragging === null || dragging === i) return;
    const reordered = [...clips];
    const [moved] = reordered.splice(dragging, 1);
    reordered.splice(i, 0, moved);
    onReorder?.(reordered);
    setDragging(null);
    setDragOver(null);
  };

  if (!clips.length) {
    return (
      <div style={styles.empty}>
        <p>No clips in timeline</p>
      </div>
    );
  }

  const totalDuration = clips.reduce((sum, c) => sum + (c.duration || 0), 0);

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <span style={styles.headerLabel}>Timeline</span>
        <span style={styles.headerMeta}>{clips.length} clips · {totalDuration.toFixed(1)}s total</span>
      </div>
      <div ref={listRef} style={styles.track}>
        {clips.map((clip, i) => (
          <div
            key={i}
            draggable
            onDragStart={() => handleDragStart(i)}
            onDragOver={(e) => handleDragOver(e, i)}
            onDrop={() => handleDrop(i)}
            onDragEnd={() => { setDragging(null); setDragOver(null); }}
            style={{
              ...styles.clip,
              width: `${Math.max(60, (clip.duration || 2) * 40)}px`,
              opacity: dragging === i ? 0.5 : 1,
              outline: dragOver === i ? "2px solid #7c3aed" : "none",
            }}
          >
            {clip.thumbnail && (
              <img src={clip.thumbnail} alt="" style={styles.thumb} />
            )}
            <div style={styles.clipInfo}>
              <p style={styles.clipName}>{clip.name || `Clip ${i + 1}`}</p>
              <p style={styles.clipDur}>{(clip.duration || 0).toFixed(1)}s</p>
            </div>
            {onRemove && (
              <button style={styles.removeBtn} onClick={() => onRemove(i)}>✕</button>
            )}
          </div>
        ))}
      </div>
      <div style={styles.ruler}>
        {Array.from({ length: Math.ceil(totalDuration) + 1 }).map((_, i) => (
          <div key={i} style={{ ...styles.tick, left: `${i * 40}px` }}>
            <div style={styles.tickLine} />
            <span style={styles.tickLabel}>{i}s</span>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { background: "#0f172a", borderRadius: 10, overflow: "hidden", userSelect: "none" },
  header: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.6rem 1rem", borderBottom: "1px solid #1e293b" },
  headerLabel: { color: "#e2e8f0", fontWeight: 600, fontSize: "0.9rem" },
  headerMeta: { color: "#475569", fontSize: "0.8rem" },
  track: { display: "flex", gap: "4px", padding: "0.75rem 1rem", overflowX: "auto", minHeight: 70, alignItems: "center" },
  clip: {
    background: "#1e293b", border: "1px solid #334155", borderRadius: 6,
    padding: "0.4rem 0.5rem", cursor: "grab", display: "flex", alignItems: "center",
    gap: "0.4rem", flexShrink: 0, position: "relative", height: 56,
  },
  thumb: { width: 48, height: 32, objectFit: "cover", borderRadius: 3, flexShrink: 0 },
  clipInfo: { minWidth: 0 },
  clipName: { color: "#e2e8f0", fontSize: "0.75rem", fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
  clipDur: { color: "#64748b", fontSize: "0.7rem" },
  removeBtn: { position: "absolute", top: 2, right: 2, background: "transparent", border: "none", color: "#64748b", cursor: "pointer", fontSize: "0.65rem", lineHeight: 1 },
  ruler: { position: "relative", height: 20, padding: "0 1rem", borderTop: "1px solid #1e293b", overflowX: "hidden" },
  tick: { position: "absolute", top: 0 },
  tickLine: { width: 1, height: 6, background: "#334155" },
  tickLabel: { color: "#475569", fontSize: "0.6rem", whiteSpace: "nowrap" },
  empty: { padding: "2rem", textAlign: "center", color: "#475569", fontSize: "0.9rem" },
};
