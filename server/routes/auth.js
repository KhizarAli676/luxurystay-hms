const router = require('express').Router();
const { anon, asUser, fail, wrap } = require('../utils/db'), { auth } = require('../middleware/auth');

const profileOf = async (token, id) => (await asUser(token).from('profiles').select('id,name,email,role,active').eq('id', id).single()).data;
const reply = async (session, userId) => ({ token: session.access_token, refresh_token: session.refresh_token, user: await profileOf(session.access_token, userId) });

router.post('/login', wrap(async (req, res) => {
  const { data, error } = await anon.auth.signInWithPassword({ email: req.body.email || '', password: req.body.password || '' });
  if (error) throw fail(400, /confirm/i.test(error.message) ? 'Please confirm your email first' : 'Wrong email or password');
  const out = await reply(data.session, data.user.id);
  if (!out.user || !out.user.active) throw fail(403, 'This account is inactive');
  res.json(out);
}));

// Anyone can sign up, and always as a guest. An admin gives staff roles later (see /api/users).
router.post('/register', wrap(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password || password.length < 6) throw fail(400, 'Name, email and a password of 6+ characters are required');
  const { data, error } = await anon.auth.signUp({ email, password, options: { data: { name } } });
  if (error) throw fail(400, error.message);
  if (!data.session) return res.status(201).json({ needsConfirm: true });
  res.status(201).json(await reply(data.session, data.user.id));
}));

// Supabase tokens last about an hour; the website swaps its refresh token for a new one
router.post('/refresh', wrap(async (req, res) => {
  const { data, error } = await anon.auth.refreshSession({ refresh_token: req.body.refresh_token || '' });
  if (error || !data.session) throw fail(401, 'Session expired. Please log in again');
  res.json(await reply(data.session, data.user.id));
}));

router.get('/me', auth(), (req, res) => res.json({ id: req.user.id, name: req.user.name, email: req.user.email, role: req.user.role }));
module.exports = router;
