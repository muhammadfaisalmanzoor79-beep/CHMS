// src/features/visits/api/visitCodingApi.ts
import api from '../../../api/httpClient';

export interface DiagnosisCatalogItem {
  diagnosisId: number;
  code: string;
  name: string;
  description?: string | null;
}

export interface ProcedureCatalogItem {
  procedureId: number;
  code?: string | null;
  name: string;
  description?: string | null;
}

export interface VisitDiagnosis {
  visitDiagnosisId: number;
  visitId: number;
  diagnosisId: number;
  code: string;
  name: string;
  isPrimary: boolean;
  notes?: string | null;
}

export interface VisitDiagnosisRequest {
  diagnosisId: number;
  isPrimary: boolean;
  notes?: string | null;
}

export interface VisitProcedure {
  visitProcedureId: number;
  visitId: number;
  procedureId: number;
  code?: string | null;
  name: string;
  notes?: string | null;
}

export interface VisitProcedureRequest {
  procedureId: number;
  notes?: string | null;
}

// Catalog search
export async function searchDiagnoses(
  search: string,
): Promise<DiagnosisCatalogItem[]> {
  const res = await api.get<DiagnosisCatalogItem[]>('/api/DiagnosisCatalog', {
    params: { search, page: 1, pageSize: 20 },
  });
  return res.data;
}

export async function searchProcedures(
  search: string,
): Promise<ProcedureCatalogItem[]> {
  const res = await api.get<ProcedureCatalogItem[]>('/api/ProcedureCatalog', {
    params: { search, page: 1, pageSize: 20 },
  });
  return res.data;
}

// Visit diagnoses
export async function getVisitDiagnoses(
  visitId: number,
): Promise<VisitDiagnosis[]> {
  const res = await api.get<VisitDiagnosis[]>(
    `/api/Visits/${visitId}/diagnoses`,
  );
  return res.data;
}

export async function upsertVisitDiagnoses(
  visitId: number,
  items: VisitDiagnosisRequest[],
): Promise<void> {
  await api.put(`/api/Visits/${visitId}/diagnoses`, items);
}

// Visit procedures
export async function getVisitProcedures(
  visitId: number,
): Promise<VisitProcedure[]> {
  const res = await api.get<VisitProcedure[]>(
    `/api/Visits/${visitId}/procedures`,
  );
  return res.data;
}

export async function upsertVisitProcedures(
  visitId: number,
  items: VisitProcedureRequest[],
): Promise<void> {
  await api.put(`/api/Visits/${visitId}/procedures`, items);
}