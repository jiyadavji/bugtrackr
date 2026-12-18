const STATUS_OPTIONS = [
  { value: 'todo', label: 'To do' },
  { value: 'in-progress', label: 'In progress' },
  { value: 'done', label: 'Done' },
];

export default function TicketCard({ ticket, onStatusChange, onEdit, onDelete }) {
  return (
    <div className="ticket">
      <div className="ticket-top">
        <strong>{ticket.title}</strong>
        <span className={`badge badge-${ticket.priority}`}>{ticket.priority}</span>
      </div>
      {ticket.description && <p className="muted">{ticket.description}</p>}
      <p className="muted small">Assignee: {ticket.assignee ? ticket.assignee.name : 'Unassigned'}</p>

      <div className="ticket-actions">
        <select value={ticket.status} onChange={(e) => onStatusChange(ticket, e.target.value)}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
        <button className="link" onClick={() => onEdit(ticket)}>Edit</button>
        <button className="link danger" onClick={() => onDelete(ticket)}>Delete</button>
      </div>
    </div>
  );
}
