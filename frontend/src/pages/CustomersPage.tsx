import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Customer, createCustomer, getCustomers } from '../api/customers';
import DataTable, { Column } from '../components/DataTable';

const REGIONS = ['North', 'South', 'East', 'West', 'Central'];
const STATUSES = ['ACTIVE', 'INACTIVE', 'PROSPECT', 'CHURNED'];

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [region, setRegion] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', phone: '', city: '', region: 'North', status: 'ACTIVE' });
  const navigate = useNavigate();

  const load = () => {
    setLoading(true);
    getCustomers({ search: search || undefined, status: status || undefined, region: region || undefined })
      .then(setCustomers)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [search, status, region]);

  const handleCreate = async () => {
    await createCustomer(form);
    setShowModal(false);
    setForm({ name: '', email: '', phone: '', city: '', region: 'North', status: 'ACTIVE' });
    load();
  };

  const columns: Column<Customer>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'city', header: 'City' },
    { key: 'region', header: 'Region' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <span className={`badge badge-${row.status.toLowerCase()}`}>{row.status}</span>,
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
        <h1>Customers</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Customer</button>
      </div>

      <div className="filters">
        <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="">All Regions</option>
          {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading customers...</div>
      ) : (
        <DataTable columns={columns} data={customers} onRowClick={(row) => navigate(`/customers/${row.id}`)} />
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Customer</h2>
            <div className="form-group">
              <label>Name</label>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Email</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Phone</label>
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label>City</label>
                <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Region</label>
                <select value={form.region} onChange={(e) => setForm({ ...form, region: e.target.value })}>
                  {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Status</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                  {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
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
