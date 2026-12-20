const router = require('express').Router();
const { run, fail, wrap } = require('../utils/db'), { auth, STAFF } = require('../middleware/auth');
router.get('/', auth(...STAFF), wrap(async (req, res) => res.json(await run(req.db.from('settings').select('*').eq('id', 1).single()))));
router.put('/', auth('admin'), wrap(async (req, res) => {
  const { tax_rate, policy, services } = req.body, patch = {};
  if (tax_rate !== undefined) { if (!(+tax_rate >= 0 && +tax_rate <= 100)) throw fail(400, 'Tax rate must be 0 to 100'); patch.tax_rate = +tax_rate; }
  if (policy !== undefined) patch.policy = policy;
  if (services) patch.services = services.filter(x => x.name).map(x => ({ name: x.name, price: Math.max(0, +x.price || 0) }));
  res.json(await run(req.db.from('settings').update(patch).eq('id', 1).select().single()));
}));
module.exports = router;
