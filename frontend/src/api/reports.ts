import { apiRequest } from './client';

export interface CountByLabel {
  label: string;
  count: number;
}

export interface MonthlyActivity {
  month: string;
  customers: number;
  leads: number;
  tasks: number;
  service_requests: number;
}

export interface DashboardData {
  stats: {
    total_customers: number;
    active_leads: number;
    open_service_requests: number;
    pending_tasks: number;
  };
  monthly_activity: MonthlyActivity[];
  recent_activity: {
    id: number;
    action: string;
    entity_type: string;
    entity_id: number | null;
    description: string | null;
    user_id: number | null;
    created_at: string;
  }[];
}

export interface ReportsData {
  customers_by_region: CountByLabel[];
  leads_by_stage: CountByLabel[];
  tasks_by_status: CountByLabel[];
  service_requests_by_status: CountByLabel[];
  monthly_activity: MonthlyActivity[];
}

export async function getDashboard(): Promise<DashboardData> {
  return apiRequest<DashboardData>('/api/reports/dashboard');
}

export async function getReports(): Promise<ReportsData> {
  return apiRequest<ReportsData>('/api/reports');
}
