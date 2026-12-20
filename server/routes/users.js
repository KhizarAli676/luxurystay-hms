const router = require('express').Router();
const { run, fail, wrap } = require('../utils/db'), { auth } = require('../middleware/auth');
const ROLES = ['admin', 'manager', 'receptionist', 'housekeeping', 'guest'];
router.use(auth('admin'));
router.get('/', wrap(async (req, res) => res.json(await run(req.db.from('profiles').select('*').order('role').order('name')))));
router.put('/:id', wrap(async (req, res) => {
  const patch = {};
  if (req.body.role !== undefined) { if (!ROLES.includes(req.body.role)) throw fail(400, 'Unknown role'); patch.role = req.body.role; }
  if (req.body.active !== undefined) patch.active = !!req.body.active;
  res.json(await run(req.db.from('profiles').update(patch).eq('id', req.params.id).select().single()));
}));
module.exports = router;
