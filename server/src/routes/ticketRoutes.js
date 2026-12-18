const router = require('express').Router();
const { updateTicket, deleteTicket } = require('../controllers/ticketController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/:id').put(updateTicket).delete(deleteTicket);

module.exports = router;
