import { Routes, Route } from 'react-router-dom';
import { useEffect } from 'react';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import LiveMapPage from './pages/LiveMapPage';
import AnalyticsPage from './pages/AnalyticsPage';
import TreesPage from './pages/TreesPage';
import EnvironmentalPage from './pages/EnvironmentalPage';
import ReportsPage from './pages/ReportsPage';
import AwarenessPage from './pages/AwarenessPage';
import CitizenPage from './pages/CitizenPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import { useSignalR } from './services/signalrService';
import { useAppDispatch } from './store/hooks';
import { addIssue, updateIssue } from './store/issuesSlice';

export default function App() {
  const dispatch = useAppDispatch();
  const { connection, startConnection } = useSignalR();

  useEffect(() => {
    startConnection();
  }, []);

  useEffect(() => {
    if (!connection) return;
    connection.on('IssueCreated', (issue) => dispatch(addIssue(issue)));
    connection.on('IssueUpdated', (issue) => dispatch(updateIssue(issue)));
    return () => {
      connection.off('IssueCreated');
      connection.off('IssueUpdated');
    };
  }, [connection]);

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="map" element={<LiveMapPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="trees" element={<TreesPage />} />
        <Route path="environment" element={<EnvironmentalPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="awareness" element={<AwarenessPage />} />
        <Route path="citizens" element={<CitizenPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />
      </Route>
    </Routes>
  );
}
