// src/features/medicines/api/medicinesApi.ts
import api from '../../../api/httpClient';

export interface MedicineItem {
  medicineId: number;
  name: string;
  genericName?: string | null;
  strength?: string | null;
  form?: string | null;
}

export async function searchMedicines(
  search: string,
): Promise<MedicineItem[]> {
  const res = await api.get<MedicineItem[]>('/api/Medicines', {
    params: { search, page: 1, pageSize: 20 },
  });
  return res.data;
}