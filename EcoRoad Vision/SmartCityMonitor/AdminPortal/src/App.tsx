import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import AdminLayout from './components/AdminLayout';
import DashboardPage from './pages/DashboardPage';
import IssuesManagementPage from './pages/IssuesManagementPage';
import AnalyticsPage from './pages/AnalyticsPage';
import UsersPage from './pages/UsersPage';
import { useAppSelector } from './store/hooks';

function RequireAuth({ children }: { children: JSX.Element }) {
  const { token } = useAppSelector(s => s.auth);
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/admin" replace />} />
      <Route
        path="/admin"
        element={<RequireAuth><AdminLayout /></RequireAuth>}
      >
        <Route index element={<DashboardPage />} />
        <Route path="issues" element={<IssuesManagementPage />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="garbage" element={<PlaceholderPage title="Garbage Management" icon="🗑️" />} />
        <Route path="trees" element={<PlaceholderPage title="Tree Management" icon="🌳" />} />
        <Route path="map" element={<PlaceholderPage title="GIS Map Monitor" icon="🗺️" />} />
        <Route path="assignments" element={<PlaceholderPage title="Task Assignments" icon="📋" />} />
        <Route path="notifications" element={<PlaceholderPage title="Notifications" icon="🔔" />} />
        <Route path="reports" element={<PlaceholderPage title="Reports & Export" icon="📄" />} />
        <Route path="audit" element={<PlaceholderPage title="Audit Logs" icon="🔍" />} />
        <Route path="settings" element={<PlaceholderPage title="Settings" icon="⚙️" />} />
      </Route>
    </Routes>
  );
}

function PlaceholderPage({ title, icon }: { title: string; icon: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center py-20">
      <div className="text-6xl mb-4">{icon}</div>
      <h2 className="text-2xl font-bold text-white mb-2">{title}</h2>
      <p className="text-slate-400">This module is part of the complete enterprise implementation.</p>
    </div>
  );
}
