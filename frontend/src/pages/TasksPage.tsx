import { useEffect, useState } from 'react';
import { Task, createTask, getTasks, updateTask } from '../api/tasks';
import DataTable, { Column } from '../components/DataTable';

const STATUSES = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', status: 'PENDING', due_date: '',
  });

  const load = () => {
    setLoading(true);
    getTasks({ status: statusFilter || undefined })
      .then(setTasks)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusFilter]);

  const handleCreate = async () => {
    await createTask({
      ...form,
      due_date: form.due_date || null,
    });
    setShowModal(false);
    setForm({ title: '', description: '', status: 'PENDING', due_date: '' });
    load();
  };

  const handleComplete = async (task: Task) => {
    await updateTask(task.id, { status: 'COMPLETED' });
    load();
  };

  const columns: Column<Task>[] = [
    { key: 'title', header: 'Title' },
    {
      key: 'status',
      header: 'Status',
      render: (row) => <span className={`badge badge-${row.status.toLowerCase()}`}>{row.status}</span>,
    },
    {
      key: 'due_date',
      header: 'Due Date',
      render: (row) => row.due_date ? new Date(row.due_date).toLocaleDateString() : '—',
    },
    {
      key: 'related_customer_id',
      header: 'Customer',
      render: (row) => row.related_customer_id ? `#${row.related_customer_id}` : '—',
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) =>
        row.status !== 'COMPLETED' ? (
          <button className="btn btn-secondary btn-sm" onClick={() => handleComplete(row)}>Complete</button>
        ) : null,
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Tasks</h1>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>+ Add Task</button>
      </div>

      <div className="filters">
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading tasks...</div>
      ) : (
        <DataTable columns={columns} data={tasks} />
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h2>Add Task</h2>
            <div className="form-group">
              <label>Title</label>
              <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} />
            </div>
            <div className="form-group">
              <label>Due Date</label>
              <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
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
