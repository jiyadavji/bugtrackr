import { useState } from 'react';

const EMPTY = { title: '', description: '', priority: 'medium', status: 'todo', assignee: '' };

// Used for both creating and editing a ticket. `initial` is set when editing.
export default function TicketForm({ initial, users, onSubmit, onCancel }) {
  const [form, setForm] = useState(
    initial
      ? {
          title: initial.title,
          description: initial.description || '',
          priority: initial.priority,
          status: initial.status,
          assignee: initial.assignee?._id || '',
        }
      : EMPTY
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return setError('Title is required');
    setError('');
    setSaving(true);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <form className="card form" onSubmit={submit}>
      <h3>{initial ? 'Edit ticket' : 'New ticket'}</h3>
      {error && <p className="error">{error}</p>}

      <label>Title</label>
      <input name="title" value={form.title} onChange={change} maxLength={120} placeholder="e.g. Login button not working" />

      <label>Description</label>
      <textarea name="description" value={form.description} onChange={change} rows={3} maxLength={2000} />

      <div className="row">
        <div>
          <label>Priority</label>
          <select name="priority" value={form.priority} onChange={change}>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
        <div>
          <label>Status</label>
          <select name="status" value={form.status} onChange={change}>
            <option value="todo">To do</option>
            <option value="in-progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div>
          <label>Assignee</label>
          <select name="assignee" value={form.assignee} onChange={change}>
            <option value="">Unassigned</option>
            {users.map((u) => (
              <option key={u._id} value={u._id}>{u.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="actions">
        <button type="submit" className="btn" disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
        <button type="button" className="btn btn-light" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
