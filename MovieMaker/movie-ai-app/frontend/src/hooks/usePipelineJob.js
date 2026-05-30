import { useState, useEffect, useRef, useCallback } from "react";

export function usePipelineJob(jobId, wsBaseUrl = "ws://localhost:8000") {
  const [messages, setMessages] = useState([]);
  const [status, setStatus] = useState("idle");
  const wsRef = useRef(null);

  useEffect(() => {
    if (!jobId) return;

    setMessages([]);
    setStatus("connecting");

    const ws = new WebSocket(`${wsBaseUrl}/api/pipeline/ws/${jobId}`);
    wsRef.current = ws;

    ws.onopen = () => setStatus("running");
    ws.onclose = () => setStatus((s) => (s === "running" ? "disconnected" : s));

    ws.onmessage = (e) => {
      try {
        const msg = JSON.parse(e.data);
        setMessages((prev) => [...prev, msg]);
        if (msg.status === "complete") setStatus("complete");
        if (msg.status === "error") setStatus("error");
      } catch {}
    };

    return () => ws.close();
  }, [jobId, wsBaseUrl]);

  const latestStep = messages.length > 0 ? messages[messages.length - 1] : null;
  const stepsByName = messages.reduce((acc, m) => {
    acc[m.step] = m;
    return acc;
  }, {});

  return { messages, status, latestStep, stepsByName };
}
