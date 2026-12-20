const router = require('express').Router();
const { run, fail, wrap } = require('../utils/db'), { auth, FRONT } = require('../middleware/auth');
const { BOOKING_SELECT, invoiceOf } = require('../utils/report');
router.use(auth(...FRONT));

router.get('/', wrap(async (req, res) => res.json(await run(req.db.from('bookings').select(BOOKING_SELECT).order('created_at', { ascending: false })))));

router.post('/', wrap(async (req, res) => {
  const { guest_id, room_id, check_in, check_out } = req.body;
  if (!guest_id || !room_id || !check_in || !check_out) throw fail(400, 'Guest, room and both dates are required');
  if (!(check_in < check_out)) throw fail(400, 'Check-out must be after check-in');
  // The database refuses overlapping bookings for the same room (exclusion constraint)
  res.status(201).json(await run(req.db.from('bookings').insert({ guest_id, room_id, check_in, check_out, created_by: req.user.id }).select(BOOKING_SELECT).single()));
}));

// reserved -> checked-in -> checked-out (or reserved -> cancelled). The database function also updates the room and creates the cleaning task.
router.put('/:id/status', wrap(async (req, res) => {
  await run(req.db.rpc('change_booking_status', { p_id: req.params.id, p_status: req.body.status }));
  res.json(await run(req.db.from('bookings').select(BOOKING_SELECT).eq('id', req.params.id).single()));
}));

router.post('/:id/extras', wrap(async (req, res) => {
  await run(req.db.rpc('add_extra', { p_booking: req.params.id, p_name: req.body.name }));
  res.json(await run(req.db.from('bookings').select(BOOKING_SELECT).eq('id', req.params.id).single()));
}));

router.get('/:id/invoice', wrap(async (req, res) => {
  const booking = await run(req.db.from('bookings').select(BOOKING_SELECT).eq('id', req.params.id).single());
  const settings = await run(req.db.from('settings').select('tax_rate').eq('id', 1).single());
  res.json({ booking, invoice: invoiceOf(booking, +settings.tax_rate) });
}));
module.exports = router;
