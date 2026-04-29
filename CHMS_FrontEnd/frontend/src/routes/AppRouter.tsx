import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { ProtectedRoute } from './ProtectedRoute';
import { MainLayout } from '../components/layout/MainLayout';
import { ClinicsPage } from '../features/clinics/pages/ClinicsPage';
import { ClinicUsersPage } from '../features/clinicUsers/pages/ClinicUsersPage';
import { PatientsPage } from '../features/patients/pages/PatientsPage';
import { AppointmentsPage } from '../features/appointments/pages/AppointmentsPage';
import { VisitDetailPage } from '../features/visits/pages/VisitDetailPage';
import { BillingPage } from '../features/billing/pages/BillingPage';
import { PatientDocumentsPage } from '../features/documents/pages/PatientDocumentsPage';

export const AppRouter = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />

        {/* Super Admin */}
        <Route path="super-admin/clinics" element={<ClinicsPage />} />
        <Route path="clinic-admin/users" element={<ClinicUsersPage />} />
        <Route path="patients" element={<PatientsPage />} />
        <Route path="appointments" element={<AppointmentsPage />} />
        <Route path="visits/:id" element={<VisitDetailPage />} />
        <Route path="billing" element={<BillingPage />} />
        <Route path="patients/:id/documents" element={<PatientDocumentsPage />} />
        {/* here later: clinic-admin/users, patients, appointments, etc. */}
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  </BrowserRouter>
);