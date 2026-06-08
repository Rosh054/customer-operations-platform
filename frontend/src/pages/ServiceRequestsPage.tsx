import { useEffect, useState } from 'react';
import {
  ServiceRequest,
  createServiceRequest,
  getServiceRequests,
  updateServiceRequest,
} from '../api/serviceRequests';
import DataTable, { Column } from '../components/DataTable';

const STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];

export default function ServiceRequestsPage() {
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', status: 'OPEN', customer_id: '' });

  const load = () => {
    setLoading(true);
    getServiceRequests({ status: statusFilter || undefined })
      .then(setRequests)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusFilter]);

  const handleCreate = async () => {
    await createServiceRequest({
      title: form.title,
      description: form.description,
      status: form.status,
      customer_id: form.customer_id ? Number(form.customer_id) : null,
    });
    setShowModal(false);
    setForm({ title: '', description: '', status: 'OPEN', customer_id: '' });
    load();
  };

  const handleStatusChange = async (sr: ServiceRequest, newStatus: string) => {
    await updateServiceRequest(sr.id, { status: newStatus });
    load();
  };

  const columns: Column<ServiceRequest>[] = [
    { key: 'title', header: 'Title' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => (
        <select
          value={row.status}
          onChange={(e) => handleStatusChange(row, e.target.value)}
          onClick={(e) => e.stopPropagation()}
          style={{ fontSize: '0.8125rem', padding: '0.25rem' }}
        >
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
    {
      key: 'customer_id',
      header: 'Customer',
      render: (row) => row.customer_id ? `#${row.customer_id}` : '—',
    },
    {
      key: 'created_at',
      header: 'Created',
      render: (row) => new Date(row.created_at).toLocaleDateString(),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Service Requests</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ New Request</button>
      </div>

      <div className="filters">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading service requests...</div>
      ) : (
        <DataTable columns={columns} data={requests} />
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>New Service Request</h2>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="form-group">
              <label>Customer ID (optional)</label>
              <input type="number" value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })} />
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate}>Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
