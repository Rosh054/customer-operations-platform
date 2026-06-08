import { apiRequest } from './client';
import { Note } from './customers';

export interface ServiceRequest {
  id: number;
  title: string;
  description: string | null;
  status: string;
  customer_id: number | null;
  assigned_to: number | null;
  created_at: string;
  updated_at: string;
}

export interface ServiceRequestDetail extends ServiceRequest {
  notes: Note[];
}

export async function getServiceRequests(params?: { status?: string }): Promise<ServiceRequest[]> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  const qs = query.toString();
  return apiRequest<ServiceRequest[]>(`/api/service-requests${qs ? `?${qs}` : ''}`);
}

export async function createServiceRequest(data: Partial<ServiceRequest>): Promise<ServiceRequest> {
  return apiRequest<ServiceRequest>('/api/service-requests', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateServiceRequest(
  id: number,
  data: Partial<ServiceRequest>
): Promise<ServiceRequest> {
  return apiRequest<ServiceRequest>(`/api/service-requests/${id}`, {
    method: 'PUT',
    body: JSON.stringify(data),
  });
}

export async function addServiceRequestNote(id: number, content: string): Promise<Note> {
  return apiRequest<Note>(`/api/service-requests/${id}/notes`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  });
}
