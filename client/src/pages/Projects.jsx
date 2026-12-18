import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';

export default function Projects() {
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState({ name: '', description: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await api.get('/projects');
      setProjects(res.data.projects);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const create = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) return setError('Project name is required');
    setError('');
    try {
      await api.post('/projects', form);
      setForm({ name: '', description: '' });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (project) => {
    if (!window.confirm(`Delete "${project.name}" and all its tickets?`)) return;
    try {
      await api.delete(`/projects/${project._id}`);
      setProjects(projects.filter((p) => p._id !== project._id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="page">
      <h2>Your projects</h2>
      {error && <p className="error">{error}</p>}

      <form className="card form" onSubmit={create}>
        <h3>New project</h3>
        <input placeholder="Project name" value={form.name} maxLength={80} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input placeholder="Description (optional)" value={form.description} maxLength={500} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        <button className="btn">Create project</button>
      </form>

      {loading ? (
        <p className="center">Loading...</p>
      ) : projects.length === 0 ? (
        <p className="muted center">No projects yet. Create your first one above.</p>
      ) : (
        <div className="grid">
          {projects.map((p) => (
            <div key={p._id} className="card">
              <h3>{p.name}</h3>
              <p className="muted">{p.description || 'No description'}</p>
              <p className="muted">{p.ticketCount} {p.ticketCount === 1 ? 'ticket' : 'tickets'}</p>
              <div className="actions">
                <Link className="btn" to={`/projects/${p._id}`}>Open board</Link>
                <button className="btn btn-danger" onClick={() => remove(p)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
