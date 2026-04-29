import api from '../../../api/httpClient';

export interface Clinic {
  clinicId: number;
  name: string;
  code: string;
  legalName?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  city?: string | null;
  country?: string | null;
  subscriptionPlan?: string | null;
  isActive: boolean;
  createdDate: string;
}

export interface CreateClinicRequest {
  name: string;
  code: string;
  legalName?: string | null;
  phoneNumber?: string | null;
  email?: string | null;
  websiteUrl?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  state?: string | null;
  postalCode?: string | null;
  country?: string | null;
  subscriptionPlan?: string | null;
}

export async function getClinics(): Promise<Clinic[]> {
  const res = await api.get<Clinic[]>('/api/Clinics');
  return res.data;
}

export async function createClinic(
  data: CreateClinicRequest,
): Promise<Clinic> {
  const res = await api.post<Clinic>('/api/Clinics', data);
  return res.data;
}