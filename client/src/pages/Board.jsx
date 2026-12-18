import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import TicketCard from '../components/TicketCard';
import TicketForm from '../components/TicketForm';

const COLUMNS = [
  { status: 'todo', title: 'To do' },
  { status: 'in-progress', title: 'In progress' },
  { status: 'done', title: 'Done' },
];

export default function Board() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [priority, setPriority] = useState(''); // '' = all
  const [formMode, setFormMode] = useState(null); // null | 'new' | ticket being edited
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadTickets = useCallback(async () => {
    const res = await api.get(`/projects/${id}/tickets`, { params: priority ? { priority } : {} });
    setTickets(res.data.tickets);
  }, [id, priority]);

  // Load project + users once
  useEffect(() => {
    (async () => {
      try {
        const [p, u] = await Promise.all([api.get(`/projects/${id}`), api.get('/users')]);
        setProject(p.data.project);
        setUsers(u.data.users);
      } catch (err) {
        setError(errorMessage(err));
      }
    })();
  }, [id]);

  // Reload tickets whenever the priority filter changes
  useEffect(() => {
    setLoading(true);
    loadTickets()
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [loadTickets]);

  const saveTicket = async (form) => {
    const body = { ...form };
    try {
      if (formMode === 'new') await api.post(`/projects/${id}/tickets`, body);
      else await api.put(`/tickets/${formMode._id}`, body);
      setFormMode(null);
      await loadTickets();
    } catch (err) {
      throw new Error(errorMessage(err)); // shown inside the form
    }
  };

  const changeStatus = async (ticket, status) => {
    try {
      await api.put(`/tickets/${ticket._id}`, { status });
      await loadTickets();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const removeTicket = async (ticket) => {
    if (!window.confirm(`Delete ticket "${ticket.title}"?`)) return;
    try {
      await api.delete(`/tickets/${ticket._id}`);
      await loadTickets();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="page">
      <Link to="/" className="muted">&larr; Back to projects</Link>
      <div className="board-head">
        <h2>{project ? project.name : 'Board'}</h2>
        <div className="board-tools">
          <select value={priority} onChange={(e) => setPriority(e.target.value)}>
            <option value="">All priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
          <button className="btn" onClick={() => setFormMode('new')}>+ New ticket</button>
        </div>
      </div>
      {project?.description && <p className="muted">{project.description}</p>}
      {error && <p className="error">{error}</p>}

      {formMode && (
        <TicketForm
          key={formMode === 'new' ? 'new' : formMode._id}
          initial={formMode === 'new' ? null : formMode}
          users={users}
          onSubmit={saveTicket}
          onCancel={() => setFormMode(null)}
        />
      )}

      {loading ? (
        <p className="center">Loading...</p>
      ) : (
        <div className="columns">
          {COLUMNS.map((col) => {
            const items = tickets.filter((t) => t.status === col.status);
            return (
              <div key={col.status} className="column">
                <h3>{col.title} <span className="count">{items.length}</span></h3>
                {items.length === 0 && <p className="muted small">No tickets</p>}
                {items.map((t) => (
                  <TicketCard key={t._id} ticket={t} onStatusChange={changeStatus} onEdit={setFormMode} onDelete={removeTicket} />
                ))}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
