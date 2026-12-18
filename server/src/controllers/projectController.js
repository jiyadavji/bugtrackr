const Project = require('../models/Project');
const Ticket = require('../models/Ticket');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// Loads a project and makes sure it belongs to the logged-in user.
async function getOwnedProject(projectId, userId) {
  const project = await Project.findById(projectId);
  if (!project) throw new AppError('Project not found', 404);
  if (String(project.owner) !== String(userId)) throw new AppError('You do not have access to this project', 403);
  return project;
}

exports.getOwnedProject = getOwnedProject;

exports.listProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ owner: req.user._id }).sort('-createdAt');
  res.json({ success: true, projects });
});

exports.createProject = asyncHandler(async (req, res) => {
  const { name, description } = req.body;
  const project = await Project.create({ name, description, owner: req.user._id });
  res.status(201).json({ success: true, project });
});

exports.getProject = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  res.json({ success: true, project });
});

exports.deleteProject = asyncHandler(async (req, res) => {
  const project = await getOwnedProject(req.params.id, req.user._id);
  await Ticket.deleteMany({ project: project._id }); // remove its tickets too
  await project.deleteOne();
  res.json({ success: true, message: 'Project and its tickets deleted' });
});
