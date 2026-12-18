const router = require('express').Router();
const { listProjects, createProject, getProject, deleteProject } = require('../controllers/projectController');
const { listTickets, createTicket } = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/').get(listProjects).post(createProject);
router.route('/:id').get(getProject).delete(deleteProject);
router.route('/:projectId/tickets').get(listTickets).post(createTicket);

module.exports = router;
