import api from '../../../api/httpClient';

export interface ClinicUser {
  userId: number;
  clinicId: number | null;
  firstName: string;
  lastName?: string | null;
  userName: string;
  email: string;
  phoneNumber?: string | null;
  gender?: string | null;
  dateOfBirth?: string | null;
  isActive: boolean;
  roles: string[];
  createdDate: string;
}

export interface CreateClinicUserRequest {
  firstName: string;
  lastName?: string | null;
  userName: string;
  email: string;
  password: string;
  gender?: string | null;
  dateOfBirth?: string | null;
  phoneNumber?: string | null;
  roleName: string; // Doctor, Receptionist, Billing, ClinicAdmin
}

export async function getClinicUsers(): Promise<ClinicUser[]> {
  const res = await api.get<ClinicUser[]>('/api/ClinicUsers');
  return res.data;
}

export async function createClinicUser(
  data: CreateClinicUserRequest,
): Promise<ClinicUser> {
  const res = await api.post<ClinicUser>('/api/ClinicUsers', data);
  return res.data;
}