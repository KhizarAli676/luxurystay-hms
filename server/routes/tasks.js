const router = require('express').Router();
const { run, fail, wrap } = require('../utils/db'), { auth, STAFF } = require('../middleware/auth');
// Staff see every task, guests only their own (the database decides which rows come back)
router.get('/', auth(), wrap(async (req, res) => res.json(await run(req.db.from('tasks').select('*').order('created_at', { ascending: false })))));
router.post('/', auth(), wrap(async (req, res) => {
  const { room_id, type, description } = req.body;
  if (!room_id || !description) throw fail(400, 'Room and details are required');
  res.status(201).json(await run(req.db.from('tasks').insert({ room_id, type, description, created_by: req.user.id }).select().single()));
}));
router.put('/:id', auth(...STAFF), wrap(async (req, res) => {
  if (!['open', 'in-progress', 'done'].includes(req.body.status)) throw fail(400, 'Unknown status');
  res.json(await run(req.db.from('tasks').update({ status: req.body.status }).eq('id', req.params.id).select().single()));
}));
module.exports = router;
