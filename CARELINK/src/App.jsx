import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './Pages/Login';
import Register from './Pages/Register';
import Dashboard from './Pages/Dashboard';
import Vitals from './Pages/Vitals';
import MedicalHistory from './Pages/MedicalHistory';
import DoseCalendar from './Pages/DoseCalendar';
import CareProfile from './Pages/CareProfile';
import AccountProfile from './Pages/AccountProfile';

export default function App() {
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
            path="/vitals"
            element={
              <ProtectedRoute>
                <Vitals />
              </ProtectedRoute>
            }
          />
          <Route
            path="/medical-history"
            element={
              <ProtectedRoute>
                <MedicalHistory />
              </ProtectedRoute>
            }
          />
          <Route path="/dose-calendar" element={<ProtectedRoute><DoseCalendar/></ProtectedRoute>}/>
          <Route path="/profile" element={<ProtectedRoute><CareProfile/></ProtectedRoute>} />
          <Route path="/account-profile" element={<ProtectedRoute><AccountProfile /></ProtectedRoute>}/>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>  
      </BrowserRouter>
    </AuthProvider>
  );
}
