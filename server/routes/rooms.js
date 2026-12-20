const router = require('express').Router();
const { run, fail, wrap } = require('../utils/db'), { auth, STAFF, MGMT } = require('../middleware/auth');
const STATUSES = ['available', 'reserved', 'occupied', 'cleaning', 'maintenance'];
router.get('/', auth(...STAFF), wrap(async (req, res) => res.json(await run(req.db.from('rooms').select('*').order('number')))));
// Id and number only (guests use this to pick their room for a request)
router.get('/numbers', auth(), wrap(async (req, res) => res.json(await run(req.db.rpc('list_room_numbers')))));
router.post('/', auth(...MGMT), wrap(async (req, res) => {
  const { number, type, price } = req.body;
  if (!number || !(+price >= 0)) throw fail(400, 'Room number and a valid price are required');
  res.status(201).json(await run(req.db.from('rooms').insert({ number: String(number).trim(), type, price: +price }).select().single()));
}));
router.put('/:id', auth(...MGMT), wrap(async (req, res) => {
  const { number, type, price } = req.body;
  res.json(await run(req.db.from('rooms').update({ number, type, price }).eq('id', req.params.id).select().single()));
}));
router.put('/:id/status', auth(...STAFF), wrap(async (req, res) => {
  if (!STATUSES.includes(req.body.status)) throw fail(400, 'Unknown status');
  await run(req.db.rpc('set_room_status', { p_room: req.params.id, p_status: req.body.status })); res.json({ ok: true });
}));
router.delete('/:id', auth(...MGMT), wrap(async (req, res) => { await run(req.db.from('rooms').delete().eq('id', req.params.id)); res.json({ ok: true }); }));
module.exports = router;
