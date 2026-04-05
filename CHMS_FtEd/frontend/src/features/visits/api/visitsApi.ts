// src/features/visits/api/visitsApi.ts
import api from '../../../api/httpClient';

export interface Visit {
  visitId: number;
  clinicId: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  appointmentId?: number | null;
  visitDate: string;
  chiefComplaint?: string | null;
  historyOfPresentIllness?: string | null;
  pastMedicalHistory?: string | null;
  medicationsHistory?: string | null;
  allergies?: string | null;
  physicalExamination?: string | null;
  assessment?: string | null;
  plan?: string | null;
  isSigned: boolean;
  signedAt?: string | null;
  createdDate: string;

  heightCm?: number | null;
  weightKg?: number | null;
  temperatureC?: number | null;
  pulseRate?: number | null;
  respiratoryRate?: number | null;
  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;
  oxygenSaturation?: number | null;
  vitalsNotes?: string | null;
}

export interface CreateVisitRequest {
  appointmentId: number;
  chiefComplaint?: string | null;
  historyOfPresentIllness?: string | null;
  pastMedicalHistory?: string | null;
  medicationsHistory?: string | null;
  allergies?: string | null;
  physicalExamination?: string | null;
  assessment?: string | null;
  plan?: string | null;
}

export interface UpdateVisitRequest {
  chiefComplaint?: string | null;
  historyOfPresentIllness?: string | null;
  pastMedicalHistory?: string | null;
  medicationsHistory?: string | null;
  allergies?: string | null;
  physicalExamination?: string | null;
  assessment?: string | null;
  plan?: string | null;
}

export interface UpdateVitalsRequest {
  heightCm?: number | null;
  weightKg?: number | null;
  temperatureC?: number | null;
  pulseRate?: number | null;
  respiratoryRate?: number | null;
  bloodPressureSystolic?: number | null;
  bloodPressureDiastolic?: number | null;
  oxygenSaturation?: number | null;
  notes?: string | null;
}

export async function getVisit(visitId: number): Promise<Visit> {
  const res = await api.get<Visit>(`/api/Visits/${visitId}`);
  return res.data;
}

export async function createVisit(
  data: CreateVisitRequest,
): Promise<Visit> {
  const res = await api.post<Visit>('/api/Visits', data);
  return res.data;
}

export async function updateVisit(
  visitId: number,
  data: UpdateVisitRequest,
): Promise<void> {
  await api.put(`/api/Visits/${visitId}`, data);
}

export async function updateVitals(
  visitId: number,
  data: UpdateVitalsRequest,
): Promise<void> {
  await api.put(`/api/Visits/${visitId}/vitals`, data);
}