// src/features/documents/api/documentsApi.ts
import api from '../../../api/httpClient';

export interface DocumentModel {
  documentId: number;
  clinicId: number;
  patientId?: number | null;
  visitId?: number | null;
  invoiceId?: number | null;
  fileName: string;
  originalFileName: string;
  contentType: string;
  fileSizeBytes: number;
  documentType: string;
  uploadedDate: string;
}

export async function getDocumentsByPatient(
  patientId: number,
): Promise<DocumentModel[]> {
  const res = await api.get<DocumentModel[]>(
    `/api/Documents/by-patient/${patientId}`,
  );
  return res.data;
}

// expects FormData with file, patientId, documentType, etc.
export async function uploadDocument(formData: FormData): Promise<DocumentModel> {
  const res = await api.post<DocumentModel>('/api/Documents/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export async function deleteDocument(id: number): Promise<void> {
  await api.delete(`/api/Documents/${id}`);
}

export async function downloadDocument(
  doc: DocumentModel,
): Promise<void> {
  const res = await api.get<Blob>(`/api/Documents/${doc.documentId}/download`, {
    responseType: 'blob',
  });

  const blob = new Blob([res.data], { type: doc.contentType });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = doc.originalFileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}