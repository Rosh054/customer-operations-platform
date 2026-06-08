import { useEffect, useState } from 'react';
import { Lead, convertLead, createLead, getLeads, updateLead } from '../api/leads';
import DataTable, { Column } from '../components/DataTable';

const STAGES = ['NEW', 'CONTACTED', 'QUALIFIED', 'LOST', 'CONVERTED'];
const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH'];
const SOURCES = ['Website', 'Referral', 'Trade Show', 'Cold Call', 'Partner', 'Social Media'];

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [stageFilter, setStageFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', source: 'Website', stage: 'NEW', priority: 'MEDIUM',
  });

  const load = () => {
    setLoading(true);
    getLeads({ stage: stageFilter || undefined })
      .then(setLeads)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [stageFilter]);

  const handleCreate = async () => {
    await createLead(form);
    setShowModal(false);
    setForm({ name: '', email: '', phone: '', source: 'Website', stage: 'NEW', priority: 'MEDIUM' });
    load();
  };

  const handleStageChange = async (lead: Lead, newStage: string) => {
    await updateLead(lead.id, { stage: newStage });
    load();
  };

  const handleConvert = async (lead: Lead) => {
    if (!confirm(`Convert "${lead.name}" to a customer?`)) return;
    await convertLead(lead.id);
    load();
  };

  const columns: Column<Lead>[] = [
    { key: 'name', header: 'Name' },
    { key: 'email', header: 'Email' },
    { key: 'source', header: 'Source' },
    {
      key: 'stage',
      header: 'Stage',
      render: (row) => (
        <select
          value={row.stage}
          onChange={(e) => handleStageChange(row, e.target.value)}
          onClick={(e) => e.stopPropagation()}
          style={{ fontSize: '0.8125rem', padding: '0.25rem' }}
          disabled={row.stage === 'CONVERTED'}
        >
          {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      render: (row) => <span className={`badge badge-${row.priority.toLowerCase()}`}>{row.priority}</span>,
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.stage !== 'CONVERTED' ? (
          <button className="btn btn-secondary btn-sm" onClick={() => handleConvert(row)}>Convert</button>
        ) : (
          <span className="badge badge-completed">Converted</span>
        ),
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Lead Pipeline</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Lead</button>
      </div>

      <div className="filters">
        <select value={stageFilter} onChange={(e) => setStageFilter(e.target.value)}>
          <option value="">All Stages</option>
          {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading leads...</div>
      ) : (
        <DataTable columns={columns} data={leads} />
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Lead</h2>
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
                <label>Source</label>
                <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })}>
                  {SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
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
