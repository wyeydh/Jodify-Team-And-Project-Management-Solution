import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LoadingProvider } from './context/LoadingContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import DashboardLayout from './components/layout/DashboardLayout';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import LandingPage from './pages/public/LandingPage';

// Team Leader Pages
import TLDashboard from './pages/teamlead/TLDashboard';
import TLProjects from './pages/teamlead/TLProjects';
import TLTasks from './pages/teamlead/TLTasks';
import TLTeam from './pages/teamlead/TLTeam';
import TLReports from './pages/teamlead/TLReports';
import ManageLeaves from './pages/teamlead/ManageLeaves';

// Employee Pages
import EmpDashboard from './pages/employee/EmpDashboard';
import EmpTasks from './pages/employee/EmpTasks';
import EmpProjects from './pages/employee/EmpProjects';
import EmpAttendance from './pages/employee/EmpAttendance';
import EmpLeaves from './pages/employee/EmpLeaves';
import EmpProfile from './pages/employee/EmpProfile';

import { useAuth } from './context/AuthContext';

function DashboardIndex() {
  const { user } = useAuth();
  if (user?.role === 'team_leader') return <TLDashboard />;
  return <EmpDashboard />;
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LoadingProvider>
          <BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                duration: 3000,
                style: {
                  borderRadius: '12px',
                  background: '#1f2937',
                  color: '#f9fafb',
                },
              }}
            />
            <Routes>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/signup" element={<RegisterPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute roles={['team_leader', 'employee']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<DashboardIndex />} />

                {/* Team Leader Routes */}
                <Route path="tl-projects" element={<ProtectedRoute roles={['team_leader']}><TLProjects /></ProtectedRoute>} />
                <Route path="tl-tasks" element={<ProtectedRoute roles={['team_leader']}><TLTasks /></ProtectedRoute>} />
                <Route path="tl-team" element={<ProtectedRoute roles={['team_leader']}><TLTeam /></ProtectedRoute>} />
                <Route path="tl-reports" element={<ProtectedRoute roles={['team_leader']}><TLReports /></ProtectedRoute>} />
                <Route path="leaves" element={<ProtectedRoute roles={['team_leader']}><ManageLeaves /></ProtectedRoute>} />

                {/* Employee Routes */}
                <Route path="my-tasks" element={<EmpTasks />} />
                <Route path="my-projects" element={<EmpProjects />} />
                <Route path="attendance" element={<EmpAttendance />} />
                <Route path="my-leaves" element={<EmpLeaves />} />
                <Route path="profile" element={<EmpProfile />} />

                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </LoadingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
