const Ticket = require('../models/Ticket');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { getOwnedProject } = require('./projectController');

const EDITABLE = ['title', 'description', 'priority', 'status', 'assignee'];

// Pick only the allowed fields from the request body (ignore anything else).
const pickFields = (body) =>
  EDITABLE.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});

// Empty string from the UI means "unassigned"; otherwise the user must exist.
async function normaliseAssignee(data) {
  if (data.assignee === '' || data.assignee === null) {
    data.assignee = null;
  } else if (data.assignee !== undefined) {
    const user = await User.findById(data.assignee);
    if (!user) throw new AppError('Assignee user not found', 400);
  }
}

exports.listTickets = asyncHandler(async (req, res) => {
  await getOwnedProject(req.params.projectId, req.user._id);

  const filter = { project: req.params.projectId };
  if (req.query.priority) {
    if (!Ticket.PRIORITIES.includes(req.query.priority))
      throw new AppError('Priority filter must be one of: low, medium, high', 400);
    filter.priority = req.query.priority;
  }

  const tickets = await Ticket.find(filter).populate('assignee', 'name email').sort('-createdAt');
  res.json({ success: true, tickets });
});

exports.createTicket = asyncHandler(async (req, res) => {
  await getOwnedProject(req.params.projectId, req.user._id);

  const data = pickFields(req.body);
  await normaliseAssignee(data);
  const ticket = await Ticket.create({ ...data, project: req.params.projectId });
  await ticket.populate('assignee', 'name email');

  res.status(201).json({ success: true, ticket });
});

// Loads a ticket and checks the user owns its project.
async function getOwnedTicket(ticketId, userId) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) throw new AppError('Ticket not found', 404);
  await getOwnedProject(ticket.project, userId);
  return ticket;
}

exports.updateTicket = asyncHandler(async (req, res) => {
  const ticket = await getOwnedTicket(req.params.id, req.user._id);

  const data = pickFields(req.body);
  await normaliseAssignee(data);
  ticket.set(data);
  await ticket.save(); // save() runs the schema validators
  await ticket.populate('assignee', 'name email');

  res.json({ success: true, ticket });
});

exports.deleteTicket = asyncHandler(async (req, res) => {
  const ticket = await getOwnedTicket(req.params.id, req.user._id);
  await ticket.deleteOne();
  res.json({ success: true, message: 'Ticket deleted' });
});
