import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LoadingProvider } from './context/LoadingContext';
import ProtectedRoute from './layouts/ProtectedRoute';
import DashboardLayout from './layouts/DashboardLayout';
import AdminLoginPage from './pages/AdminLoginPage';

import AdminDashboard from './pages/AdminDashboard';
import ManageUsers from './pages/ManageUsers';
import ManageDepartments from './pages/ManageDepartments';
import ManageTeams from './pages/ManageTeams';
import ManageProjects from './pages/ManageProjects';
import ProjectDetails from './pages/ProjectDetails';
import ManageTasks from './pages/ManageTasks';
import AdminAttendance from './pages/AdminAttendance';
import ManageLeaves from './pages/ManageLeaves';
import AdminReports from './pages/AdminReports';
import ActivityLogs from './pages/ActivityLogs';
import AdminProfile from './pages/AdminProfile';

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
              <Route path="/login" element={<AdminLoginPage />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute roles={['admin']}>
                    <DashboardLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<AdminDashboard />} />
                <Route path="users" element={<ManageUsers />} />
                <Route path="departments" element={<ManageDepartments />} />
                <Route path="teams" element={<ManageTeams />} />
                <Route path="projects" element={<ManageProjects />} />
                <Route path="projects/:id" element={<ProjectDetails />} />
                <Route path="tasks" element={<ManageTasks />} />
                <Route path="attendance" element={<AdminAttendance />} />
                <Route path="leaves" element={<ManageLeaves />} />
                <Route path="reports" element={<AdminReports />} />
                <Route path="activities" element={<ActivityLogs />} />
                <Route path="profile" element={<AdminProfile />} />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Route>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </BrowserRouter>
        </LoadingProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
