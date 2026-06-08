import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { getDashboard, DashboardData } from '../api/reports';
import StatCard from '../components/StatCard';

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch(() => setError('Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading dashboard...</div>;
  if (error) return <div className="error-message">{error}</div>;
  if (!data) return null;

  const chartData = [...data.monthly_activity].reverse().map((m) => ({
    month: m.month,
    total: m.customers + m.leads + m.tasks + m.service_requests,
  }));

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Dashboard</h1>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Customers" value={data.stats.total_customers} icon="👥" color="#dbeafe" />
        <StatCard title="Active Leads" value={data.stats.active_leads} icon="🎯" color="#fef3c7" />
        <StatCard title="Open Service Requests" value={data.stats.open_service_requests} icon="🔧" color="#fee2e2" />
        <StatCard title="Pending Tasks" value={data.stats.pending_tasks} icon="✅" color="#dcfce7" />
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Monthly Activity</h3>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="total" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No activity data yet.</div>
          )}
        </div>

        <div className="card">
          <h3 className="card-title">Recent Activity</h3>
          {data.recent_activity.length > 0 ? (
            <ul style={{ listStyle: 'none' }}>
              {data.recent_activity.map((a) => (
                <li
                  key={a.id}
                  style={{
                    padding: '0.625rem 0',
                    borderBottom: '1px solid var(--color-border)',
                    fontSize: '0.875rem',
                  }}
                >
                  <span className={`badge badge-${a.action.includes('completed') ? 'completed' : 'new'}`}>
                    {a.action.replace(/_/g, ' ')}
                  </span>
                  <p style={{ marginTop: '0.25rem', color: 'var(--color-text-muted)' }}>
                    {a.description}
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
                    {new Date(a.created_at).toLocaleString()}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <div className="empty-state">No recent activity.</div>
          )}
        </div>
      </div>
    </div>
  );
}
