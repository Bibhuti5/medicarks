import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/common/Navbar';

// Auth
import LoginPage    from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Customer
import DashboardPage           from './pages/customer/DashboardPage';
import CatalogPage             from './pages/customer/CatalogPage';
import PrescriptionsPage       from './pages/customer/PrescriptionsPage';
import PrescriptionUploadPage  from './pages/customer/PrescriptionUploadPage';
import PrescriptionDetailPage  from './pages/customer/PrescriptionDetailPage';
import OrdersPage              from './pages/customer/OrdersPage';

// Pharmacist
import PharmacistDashboardPage from './pages/pharmacist/PharmacistDashboardPage';
import ReviewDetailPage        from './pages/pharmacist/ReviewDetailPage';

// Admin
import AuditLogPage from './pages/admin/AuditLogPage';

// ─── Guards ────────────────────────────────────────────────────────────────
const RequireAuth: React.FC<{ children: React.ReactNode; role?: string }> = ({ children, role }) => {
  const { user, isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (role && user?.role !== role) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const RedirectByRole: React.FC = () => {
  const { user } = useAuth();
  if (user?.role === 'PHARMACIST') return <Navigate to="/pharmacist" replace />;
  if (user?.role === 'ADMIN')      return <Navigate to="/admin" replace />;
  return <Navigate to="/dashboard" replace />;
};

// ─── App Shell ─────────────────────────────────────────────────────────────
const AppShell: React.FC = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="app-shell">
      {isAuthenticated && <Navbar />}
      <div className="page-layout">
        <main className="main-content">
          <Routes>
            {/* Public */}
            <Route path="/login"    element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Root redirect */}
            <Route path="/" element={
              isAuthenticated ? <RedirectByRole /> : <Navigate to="/login" replace />
            } />

            {/* Customer */}
            <Route path="/dashboard" element={
              <RequireAuth role="CUSTOMER"><DashboardPage /></RequireAuth>
            } />
            <Route path="/catalog" element={
              <RequireAuth><CatalogPage /></RequireAuth>
            } />
            <Route path="/prescriptions" element={
              <RequireAuth role="CUSTOMER"><PrescriptionsPage /></RequireAuth>
            } />
            <Route path="/prescriptions/upload" element={
              <RequireAuth role="CUSTOMER"><PrescriptionUploadPage /></RequireAuth>
            } />
            <Route path="/prescriptions/:id" element={
              <RequireAuth role="CUSTOMER"><PrescriptionDetailPage /></RequireAuth>
            } />
            <Route path="/orders" element={
              <RequireAuth role="CUSTOMER"><OrdersPage /></RequireAuth>
            } />

            {/* Pharmacist */}
            <Route path="/pharmacist" element={
              <RequireAuth role="PHARMACIST"><PharmacistDashboardPage /></RequireAuth>
            } />
            <Route path="/pharmacist/review" element={
              <RequireAuth role="PHARMACIST"><PharmacistDashboardPage /></RequireAuth>
            } />
            <Route path="/pharmacist/review/:id" element={
              <RequireAuth role="PHARMACIST"><ReviewDetailPage /></RequireAuth>
            } />

            {/* Admin */}
            <Route path="/admin" element={
              <RequireAuth role="ADMIN"><AuditLogPage /></RequireAuth>
            } />
            <Route path="/admin/audit" element={
              <RequireAuth role="ADMIN"><AuditLogPage /></RequireAuth>
            } />

            {/* 404 */}
            <Route path="*" element={
              <div className="empty-state" style={{ padding: '4rem' }}>
                <div className="empty-state-icon">🔍</div>
                <h3>Page not found</h3>
                <p>The page you're looking for doesn't exist.</p>
                <a href="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Go Home</a>
              </div>
            } />
          </Routes>
        </main>
      </div>
    </div>
  );
};

// ─── Root ───────────────────────────────────────────────────────────────────
const App: React.FC = () => (
  <AuthProvider>
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  </AuthProvider>
);

export default App;
