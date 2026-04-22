import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import ExamForm from './pages/ExamForm';
import ExamList from './pages/ExamList';
import MyExams from './pages/MyExams';
import PendingExams from './pages/PendingExams';
import EditExam from './pages/EditExam';
import Loading from './components/Loading';
import { ROLES } from './context/AuthContext';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/exams/create"
            element={
              <ProtectedRoute allowedRoles={[ROLES.USER]}>
                <ExamForm />
              </ProtectedRoute>
            }
          />

          <Route
            path="/exams"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <ExamList title="Tất cả lịch thi" fetchFunction="all" />
              </ProtectedRoute>
            }
          />

          <Route
            path="/exams/edit/:id"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <EditExam />
              </ProtectedRoute>
            }
          />

          <Route
            path="/my-exams"
            element={
              <ProtectedRoute allowedRoles={[ROLES.USER]}>
                <MyExams />
              </ProtectedRoute>
            }
          />

          <Route
            path="/pending"
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN, ROLES.SUPPORTER]}>
                <PendingExams />
              </ProtectedRoute>
            }
          />

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
