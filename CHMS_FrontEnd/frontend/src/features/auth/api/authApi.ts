import api from '../../../api/httpClient';

export interface LoginRequest {
  userName: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  userId: number;
  userName: string;
  email: string;
  clinicId?: number | null;
  roles: string[];
}

export async function login(request: LoginRequest): Promise<LoginResponse> {
  const res = await api.post<LoginResponse>('/api/User/login', request);
  return res.data;
}