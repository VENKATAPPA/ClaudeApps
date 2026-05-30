import { useState, useRef, useCallback } from "react";

export function useStreamingText() {
  const [text, setText] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [done, setDone] = useState(false);
  const abortRef = useRef(null);

  const stream = useCallback(async (fetchPromise) => {
    setText("");
    setStreaming(true);
    setDone(false);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetchPromise;
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { done: streamDone, value } = await reader.read();
        if (streamDone) break;
        const chunk = decoder.decode(value, { stream: true });
        setText((prev) => prev + chunk);
      }

      setDone(true);
    } catch (e) {
      if (e.name !== "AbortError") throw e;
    } finally {
      setStreaming(false);
    }
  }, []);

  const cancel = useCallback(() => {
    abortRef.current?.abort();
    setStreaming(false);
  }, []);

  const reset = useCallback(() => {
    setText("");
    setDone(false);
    setStreaming(false);
  }, []);

  return { text, streaming, done, stream, cancel, reset };
}
