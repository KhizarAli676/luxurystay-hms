const router = require('express').Router();
const { wrap } = require('../utils/db'), { auth, FRONT } = require('../middleware/auth'), { summary } = require('../utils/report');
router.get('/summary', auth(...FRONT), wrap(async (req, res) => res.json(await summary(req.db))));
module.exports = router;
