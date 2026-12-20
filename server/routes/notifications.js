const router = require('express').Router();
const { run, wrap } = require('../utils/db'), { auth, STAFF } = require('../middleware/auth');
router.use(auth(...STAFF));
router.get('/', wrap(async (req, res) => res.json(await run(req.db.from('notifications').select('*').order('created_at', { ascending: false }).limit(30)))));
router.put('/read', wrap(async (req, res) => { await run(req.db.from('notifications').update({ read: true }).eq('read', false)); res.json({ ok: true }); }));
module.exports = router;
