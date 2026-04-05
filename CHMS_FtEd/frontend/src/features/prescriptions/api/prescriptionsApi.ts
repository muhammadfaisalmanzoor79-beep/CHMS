// src/features/prescriptions/api/prescriptionsApi.ts
import api from '../../../api/httpClient';

export interface PrescriptionItem {
  prescriptionItemId: number;
  medicineId?: number | null;
  medicineName: string;
  dosage?: string | null;
  frequency?: string | null;
  duration?: string | null;
  instructions?: string | null;
}

export interface Prescription {
  prescriptionId: number;
  clinicId: number;
  patientId: number;
  patientName: string;
  doctorId: number;
  doctorName: string;
  visitId?: number | null;
  issueDate: string;
  notes?: string | null;
  items: PrescriptionItem[];
}

export interface PrescriptionItemRequest {
  medicineId?: number | null;
  medicineName: string;
  dosage?: string | null;
  frequency?: string | null;
  duration?: string | null;
  instructions?: string | null;
}

export interface CreatePrescriptionRequest {
  visitId: number;
  notes?: string | null;
  items: PrescriptionItemRequest[];
}

export interface UpdatePrescriptionRequest {
  notes?: string | null;
  items: PrescriptionItemRequest[];
}

export async function getPrescriptionByVisit(
  visitId: number,
): Promise<Prescription | null> {
  const res = await api.get<Prescription>(
    `/api/Prescriptions/by-visit/${visitId}`,
  );
  return res.data;
}

export async function createPrescription(
  data: CreatePrescriptionRequest,
): Promise<Prescription> {
  const res = await api.post<Prescription>('/api/Prescriptions', data);
  return res.data;
}

export async function updatePrescription(
  prescriptionId: number,
  data: UpdatePrescriptionRequest,
): Promise<void> {
  await api.put(`/api/Prescriptions/${prescriptionId}`, data);
}