const router = require('express').Router();
const { run, fail, wrap } = require('../utils/db'), { auth, FRONT } = require('../middleware/auth');
const pick = b => ({ name: b.name, email: b.email || null, phone: b.phone || null, preferences: b.preferences || null });
router.use(auth(...FRONT));
router.get('/', wrap(async (req, res) => res.json(await run(req.db.from('guests').select('*').order('name')))));
router.post('/', wrap(async (req, res) => {
  if (!req.body.name) throw fail(400, 'Guest name is required');
  res.status(201).json(await run(req.db.from('guests').insert(pick(req.body)).select().single()));
}));
router.put('/:id', wrap(async (req, res) => res.json(await run(req.db.from('guests').update(pick(req.body)).eq('id', req.params.id).select().single()))));
router.delete('/:id', wrap(async (req, res) => { await run(req.db.from('guests').delete().eq('id', req.params.id)); res.json({ ok: true }); }));
module.exports = router;
