const mongoose = require('mongoose');

const PRIORITIES = ['low', 'medium', 'high'];
const STATUSES = ['todo', 'in-progress', 'done'];

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Ticket title is required'], trim: true, maxlength: 120 },
    description: { type: String, trim: true, maxlength: 2000, default: '' },
    priority: {
      type: String,
      enum: { values: PRIORITIES, message: 'Priority must be one of: low, medium, high' },
      default: 'medium',
    },
    status: {
      type: String,
      enum: { values: STATUSES, message: 'Status must be one of: todo, in-progress, done' },
      default: 'todo',
    },
    project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true, index: true },
    assignee: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  },
  { timestamps: true }
);

const Ticket = mongoose.model('Ticket', ticketSchema);
Ticket.PRIORITIES = PRIORITIES;
Ticket.STATUSES = STATUSES;

module.exports = Ticket;
