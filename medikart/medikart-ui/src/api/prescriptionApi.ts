import api from './axiosConfig';
import { Prescription, PrescriptionSummary, ReviewDecision } from '../types';

export const prescriptionApi = {

  /** Upload a prescription file */
  upload: async (file: File, doctorName: string, doctorReg: string): Promise<Prescription> => {
    const form = new FormData();
    form.append('file', file);
    form.append('metadata', new Blob(
      [JSON.stringify({ doctorName, doctorRegistrationNumber: doctorReg })],
      { type: 'application/json' }
    ));
    const { data } = await api.post<Prescription>('/prescriptions', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return data;
  },

  /** List prescriptions for current customer */
  list: async (): Promise<PrescriptionSummary[]> => {
    const { data } = await api.get<PrescriptionSummary[]>('/prescriptions');
    return data;
  },

  /** Get full prescription detail */
  getById: async (id: string): Promise<Prescription> => {
    const { data } = await api.get<Prescription>(`/prescriptions/${id}`);
    return data;
  },

  /** Get pre-signed S3 download URL */
  getDownloadUrl: async (id: string): Promise<string> => {
    const { data } = await api.get<string>(`/prescriptions/${id}/download-url`);
    return data;
  },

  /** Validate prescription for an order (internal / pharmacist) */
  validate: async (id: string, customerId: string, medicineIds?: string[]): Promise<boolean> => {
    const params: Record<string, string> = { customerId };
    if (medicineIds?.length) params.medicineIds = medicineIds.join(',');
    const { data } = await api.get<boolean>(`/prescriptions/${id}/validate`, { params });
    return data;
  },

  /** Pharmacist — list pending prescriptions */
  listPending: async (): Promise<PrescriptionSummary[]> => {
    const { data } = await api.get<PrescriptionSummary[]>('/pharmacist/prescriptions/pending');
    return data;
  },

  /** Pharmacist — submit review decision */
  submitDecision: async (id: string, decision: ReviewDecision): Promise<void> => {
    await api.post(`/pharmacist/prescriptions/${id}/decision`, decision);
  },
};
