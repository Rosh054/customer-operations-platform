import { apiRequest } from './client';
import { Customer } from './customers';

export interface Lead {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  source: string | null;
  stage: string;
  priority: string;
  assigned_to: number | null;
  created_at: string;
  updated_at: string;
}

export async function getLeads(params?: { stage?: string }): Promise<Lead[]> {
  const query = new URLSearchParams();
  if (params?.stage) query.set('stage', params.stage);
  const qs = query.toString();
  return apiRequest<Lead[]>(`/api/leads${qs ? `?${qs}` : ''}`);
}

export async function createLead(data: Partial<Lead>): Promise<Lead> {
  return apiRequest<Lead>('/api/leads', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateLead(id: number, data: Partial<Lead>): Promise<Lead> {
  return apiRequest<Lead>(`/api/leads/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}

export async function convertLead(id: number): Promise<Customer> {
  return apiRequest<Customer>(`/api/leads/${id}/convert`, { method: 'POST' });
}
