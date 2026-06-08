import { apiRequest } from './client';

export interface Task {
  id: number;
  title: string;
  description: string | null;
  status: string;
  due_date: string | null;
  assigned_to: number | null;
  related_customer_id: number | null;
  related_lead_id: number | null;
  created_at: string;
  updated_at: string;
}

export async function getTasks(params?: { status?: string }): Promise<Task[]> {
  const query = new URLSearchParams();
  if (params?.status) query.set('status', params.status);
  const qs = query.toString();
  return apiRequest<Task[]>(`/api/tasks${qs ? `?${qs}` : ''}`);
}

export async function createTask(data: Partial<Task>): Promise<Task> {
  return apiRequest<Task>('/api/tasks', { method: 'POST', body: JSON.stringify(data) });
}

export async function updateTask(id: number, data: Partial<Task>): Promise<Task> {
  return apiRequest<Task>(`/api/tasks/${id}`, { method: 'PUT', body: JSON.stringify(data) });
}
