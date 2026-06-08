import { apiRequest } from './client';

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  city: string | null;
  region: string | null;
  status: string;
  assigned_to: number | null;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: number;
  content: string;
  created_by: number | null;
  created_at: string;
}

export interface CustomerDetail extends Customer {
  notes: Note[];
}

export async function getCustomers(params?: {
  search?: string;
  status?: string;
  region?: string;
}): Promise<Customer[]> {
  const query = new URLSearchParams();
  if (params?.search) query.set('search', params.search);
  if (params?.status) query.set('status', params.status);
  if (params?.region) query.set('region', params.region);
  const qs = query.toString();
  return apiRequest<Customer[]>(`/api/customers${qs ? `?${qs}` : ''}`);
}

export async function getCustomer(id: number): Promise<CustomerDetail> {
  return apiRequest<CustomerDetail>(`/api/customers/${id}`);
}

export async function createCustomer(data: Partial<Customer>): Promise<Customer> {
  return apiRequest<Customer>('/api/customers', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateCustomer(id: number, data: Partial<Customer>): Promise<Customer> {
  return apiRequest<Customer>(`/api/customers/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function deleteCustomer(id: number): Promise<void> {
  return apiRequest<void>(`/api/customers/${id}`, { method: 'DELETE' });
}

export async function addCustomerNote(id: number, content: string): Promise<Note> {
  return apiRequest<Note>(`/api/customers/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}
