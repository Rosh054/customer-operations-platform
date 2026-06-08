import { useEffect, useState } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts';
import { getReports, ReportsData } from '../api/reports';

const COLORS = ['#2563eb', '#16a34a', '#d97706', '#dc2626', '#7c3aed', '#0891b2'];

export default function ReportsPage() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getReports()
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">Loading reports...</div>;
  if (!data) return <div className="error-message">Failed to load reports.</div>;

  const renderTable = (title: string, items: { label: string; count: number }[]) => (
    <div className="card">
      <h3 className="card-title">{title}</h3>
      {items.length > 0 ? (
        <table style={{ width: '100%', fontSize: '0.875rem' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--color-border)' }}>
              <th style={{ textAlign: 'left', padding: '0.5rem' }}>Category</th>
              <th style={{ textAlign: 'right', padding: '0.5rem' }}>Count</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.label} style={{ borderBottom: '1px solid var(--color-border)' }}>
                <td style={{ padding: '0.5rem' }}>{item.label}</td>
                <td style={{ padding: '0.5rem', textAlign: 'right', fontWeight: 600 }}>{item.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <div className="empty-state">No data.</div>
      )}
    </div>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Reports</h1>
      </div>

      <div className="grid-2" style={{ marginBottom: '1.5rem' }}>
        <div className="card">
          <h3 className="card-title">Customers by Region</h3>
          {data.customers_by_region.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie data={data.customers_by_region} dataKey="count" nameKey="label" cx="50%" cy="50%" outerRadius={80} label>
                  {data.customers_by_region.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No data.</div>
          )}
        </div>

        <div className="card">
          <h3 className="card-title">Leads by Stage</h3>
          {data.leads_by_stage.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={data.leads_by_stage}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" fontSize={11} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="empty-state">No data.</div>
          )}
        </div>
      </div>

      <div className="grid-2">
        {renderTable('Tasks by Status', data.tasks_by_status)}
        {renderTable('Service Requests by Status', data.service_requests_by_status)}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <h3 className="card-title">Monthly Activity Summary</h3>
        {data.monthly_activity.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={[...data.monthly_activity].reverse()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" fontSize={11} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Bar dataKey="customers" fill="#2563eb" name="Customers" />
              <Bar dataKey="leads" fill="#16a34a" name="Leads" />
              <Bar dataKey="tasks" fill="#d97706" name="Tasks" />
              <Bar dataKey="service_requests" fill="#dc2626" name="Service Requests" />
              <Legend />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-state">No activity data.</div>
        )}
      </div>
    </div>
  );
}
