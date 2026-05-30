import { BrowserRouter, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import PipelinePage from "./pages/PipelinePage";
import ScriptPage from "./pages/ScriptPage";
import StoryboardPage from "./pages/StoryboardPage";
import VoicePage from "./pages/VoicePage";
import VideoPage from "./pages/VideoPage";
import EditorPage from "./pages/EditorPage";

export default function App() {
  return (
    <BrowserRouter>
      <div style={styles.layout}>
        <Sidebar />
        <main style={styles.main}>
          <Routes>
            <Route path="/" element={<PipelinePage />} />
            <Route path="/script" element={<ScriptPage />} />
            <Route path="/storyboard" element={<StoryboardPage />} />
            <Route path="/voice" element={<VoicePage />} />
            <Route path="/video" element={<VideoPage />} />
            <Route path="/editor" element={<EditorPage />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

const styles = {
  layout: { display: "flex", minHeight: "100vh" },
  main: { flex: 1, overflowY: "auto", background: "#0f172a" },
};
