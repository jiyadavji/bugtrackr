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
  const ownedProjects = await Project.find({ owner: req.user._id }).sort('-createdAt');
  const ticketCounts = ownedProjects.length
    ? await Ticket.aggregate([
        { $match: { project: { $in: ownedProjects.map((project) => project._id) } } },
        { $group: { _id: '$project', count: { $sum: 1 } } },
      ])
    : [];
  const countsByProject = ticketCounts.reduce((counts, item) => {
    counts[item._id.toString()] = item.count;
    return counts;
  }, {});
  const projects = ownedProjects.map((project) => ({
    ...project.toObject(),
    ticketCount: countsByProject[project._id.toString()] || 0,
  }));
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
