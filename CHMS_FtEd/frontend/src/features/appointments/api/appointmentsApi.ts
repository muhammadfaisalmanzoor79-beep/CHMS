// src/features/appointments/api/appointmentsApi.ts
import api from '../../../api/httpClient';

export interface Appointment {
  appointmentId: number;
  clinicId: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  departmentId?: number | null;
  serviceId?: number | null;
  scheduledStart: string;
  scheduledEnd: string;
  status: string;
  checkInTime?: string | null;
  checkOutTime?: string | null;
  cancellationReason?: string | null;
  notes?: string | null;
  createdDate: string;
}

export interface CreateAppointmentRequest {
  patientId: number;
  doctorId: number;
  departmentId?: number | null;
  serviceId?: number | null;
  scheduledStart: string;
  scheduledEnd: string;
  notes?: string | null;
}

export interface UpdateAppointmentStatusRequest {
  status: string;
  cancellationReason?: string | null;
}

export async function getAppointments(
  date: string,
  doctorId?: number,
): Promise<Appointment[]> {
  const params: any = { date };
  if (doctorId) params.doctorId = doctorId;
  const res = await api.get<Appointment[]>('/api/Appointments', { params });
  return res.data;
}

export async function createAppointment(
  data: CreateAppointmentRequest,
): Promise<Appointment> {
  const res = await api.post<Appointment>('/api/Appointments', data);
  return res.data;
}

export async function updateAppointmentStatus(
  appointmentId: number,
  data: UpdateAppointmentStatusRequest,
): Promise<void> {
  await api.patch(`/api/Appointments/${appointmentId}/status`, data);
}