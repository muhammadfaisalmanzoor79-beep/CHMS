// src/features/dashboard/api/reportsApi.ts
import api from '../../../api/httpClient';

export interface ClinicDashboard {
  totalPatients: number;
  totalAppointmentsToday: number;
  completedAppointmentsToday: number;
  revenueThisMonth: number;
  newPatientsThisMonth: number;
}

export async function getClinicDashboard(): Promise<ClinicDashboard> {
  const res = await api.get<ClinicDashboard>('/api/Reports/clinic-dashboard');
  return res.data;
}