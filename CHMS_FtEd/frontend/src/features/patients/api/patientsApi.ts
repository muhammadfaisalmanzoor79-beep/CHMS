import api from '../../../api/httpClient';

export interface Patient {
  patientId: number;
  clinicId: number;
  mrn: string;
  firstName: string;
  lastName?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  city?: string | null;
  country?: string | null;
  createdDate: string;
}

export interface CreatePatientRequest {
  mrn: string;
  firstName: string;
  lastName?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  maritalStatus?: string | null;
  occupation?: string | null;
  emergencyContactName?: string | null;
  emergencyContactPhone?: string | null;
  emergencyContactRelation?: string | null;
  insuranceProvider?: string | null;
  insurancePolicyNumber?: string | null;
  insuranceExpiryDate?: string | null;
  notes?: string | null;
}

export async function getPatients(): Promise<Patient[]> {
  const res = await api.get<Patient[]>('/api/Patients');
  return res.data;
}

export async function createPatient(
  data: CreatePatientRequest,
): Promise<Patient> {
  const res = await api.post<Patient>('/api/Patients', data);
  return res.data;
}