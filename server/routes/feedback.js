const router = require('express').Router();
const { run, fail, wrap } = require('../utils/db'), { auth, STAFF } = require('../middleware/auth');
router.get('/', auth(...STAFF), wrap(async (req, res) => res.json(await run(req.db.from('feedback').select('*').order('created_at', { ascending: false })))));
router.post('/', auth(), wrap(async (req, res) => {
  const rating = +req.body.rating;
  if (!(rating >= 1 && rating <= 5)) throw fail(400, 'Rating must be between 1 and 5');
  res.status(201).json(await run(req.db.from('feedback').insert({ rating, comment: req.body.comment || null }).select().single()));
}));
module.exports = router;
