import { FormEvent, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  CustomerDetail,
  addCustomerNote,
  deleteCustomer,
  getCustomer,
  updateCustomer,
} from '../api/customers';

export default function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [customer, setCustomer] = useState<CustomerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState('');
  const [editing, setEditing] = useState(false);
  const navigate = useNavigate();

  const load = () => {
    if (!id) return;
    getCustomer(Number(id))
      .then(setCustomer)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleAddNote = async (e: FormEvent) => {
    e.preventDefault();
    if (!id || !note.trim()) return;
    await addCustomerNote(Number(id), note);
    setNote('');
    load();
  };

  const handleDelete = async () => {
    if (!id || !confirm('Soft-delete this customer?')) return;
    await deleteCustomer(Number(id));
    navigate('/customers');
  };

  if (loading) return <div className="loading">Loading customer...</div>;
  if (!customer) return <div className="error-message">Customer not found.</div>;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/customers')} style={{ marginBottom: '0.5rem' }}>
            ← Back
          </button>
          <h1>{customer.name}</h1>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-secondary" onClick={() => setEditing(!editing)}>
            {editing ? 'Cancel Edit' : 'Edit'}
          </button>
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>Delete</button>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <h3 className="card-title">Customer Details</h3>
          {editing ? (
            <CustomerEditForm customer={customer} onSave={() => { setEditing(false); load(); }} />
          ) : (
            <dl style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: '0.5rem', fontSize: '0.875rem' }}>
              <dt style={{ color: 'var(--color-text-muted)' }}>Email</dt><dd>{customer.email}</dd>
              <dt style={{ color: 'var(--color-text-muted)' }}>Phone</dt><dd>{customer.phone || '—'}</dd>
              <dt style={{ color: 'var(--color-text-muted)' }}>City</dt><dd>{customer.city || '—'}</dd>
              <dt style={{ color: 'var(--color-text-muted)' }}>Region</dt><dd>{customer.region || '—'}</dd>
              <dt style={{ color: 'var(--color-text-muted)' }}>Status</dt>
              <dd><span className={`badge badge-${customer.status.toLowerCase()}`}>{customer.status}</span></dd>
              <dt style={{ color: 'var(--color-text-muted)' }}>Created</dt>
              <dd>{new Date(customer.created_at).toLocaleString()}</dd>
            </dl>
          )}
        </div>

        <div className="card">
          <h3 className="card-title">Notes</h3>
          <form onSubmit={handleAddNote} style={{ marginBottom: '1rem' }}>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Add a note..."
              rows={3}
              style={{ width: '100%', padding: '0.5rem', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)' }}
            />
            <button type="submit" className="btn btn-primary btn-sm" style={{ marginTop: '0.5rem' }}>Add Note</button>
          </form>
          {customer.notes.length > 0 ? (
            customer.notes.map((n) => (
              <div key={n.id} style={{ padding: '0.75rem 0', borderTop: '1px solid var(--color-border)', fontSize: '0.875rem' }}>
                <p>{n.content}</p>
                <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
                  {new Date(n.created_at).toLocaleString()}
                </p>
              </div>
            ))
          ) : (
            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem' }}>No notes yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function CustomerEditForm({ customer, onSave }: { customer: CustomerDetail; onSave: () => void }) {
  const [form, setForm] = useState({
    name: customer.name,
    email: customer.email,
    phone: customer.phone || '',
    city: customer.city || '',
    region: customer.region || '',
    status: customer.status,
  });

  const handleSave = async () => {
    await updateCustomer(customer.id, form);
    onSave();
  };

  return (
    <div>
      <div className="form-group">
        <label>Name</label>
        <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="form-group">
        <label>Email</label>
        <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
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
      <button className="btn btn-primary" onClick={handleSave}>Save Changes</button>
    </div>
  );
}
