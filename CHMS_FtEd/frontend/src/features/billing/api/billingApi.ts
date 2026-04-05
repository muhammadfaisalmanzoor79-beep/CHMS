// src/features/billing/api/billingApi.ts
import api from '../../../api/httpClient';

export interface InvoiceItem {
  invoiceItemId: number;
  serviceId?: number | null;
  description: string;
  quantity: number;
  unitPrice: number;
  discountAmount: number;
  taxAmount: number;
  lineTotal: number;
}

export interface Invoice {
  invoiceId: number;
  invoiceNumber: string;
  clinicId: number;
  patientId: number;
  patientName: string;
  visitId?: number | null;
  invoiceDate: string;
  subTotal: number;
  discountAmount: number;
  taxAmount: number;
  totalAmount: number;
  amountPaid: number;
  balanceAmount: number;
  status: string;
  notes?: string | null;
  items?: InvoiceItem[];
}

export interface Payment {
  paymentId: number;
  invoiceId: number;
  paymentDate: string;
  amount: number;
  paymentMethod: string;
  referenceNumber?: string | null;
  notes?: string | null;
}

export interface CreatePaymentRequest {
  paymentDate: string; // ISO string
  amount: number;
  paymentMethod: string;
  referenceNumber?: string | null;
  notes?: string | null;
}

export async function getInvoices(): Promise<Invoice[]> {
  const res = await api.get<Invoice[]>('/api/Invoices');
  return res.data;
}

export async function getInvoice(id: number): Promise<Invoice> {
  const res = await api.get<Invoice>(`/api/Invoices/${id}`);
  return res.data;
}

export async function getPayments(invoiceId: number): Promise<Payment[]> {
  const res = await api.get<Payment[]>(
    `/api/Payments/by-invoice/${invoiceId}`,
  );
  return res.data;
}

export async function createPayment(
  invoiceId: number,
  data: CreatePaymentRequest,
): Promise<void> {
  await api.post(`/api/Payments/by-invoice/${invoiceId}`, data);
}