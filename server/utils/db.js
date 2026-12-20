const { createClient } = require('@supabase/supabase-js');
const opts = { auth: { persistSession: false, autoRefreshToken: false } };

// Client with no user: only for login, sign-up and checking tokens
exports.anon = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY, opts);
// Client that acts as the logged-in user, so the database security rules (RLS) apply to every query
exports.asUser = token => createClient(process.env.SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY,
  { ...opts, global: { headers: { Authorization: 'Bearer ' + token } } });

const friendly = e => {
  if (e.code === '23P01') return ['Room is already booked for those dates', 400];
  if (e.code === '23505') return ['That value already exists', 400];
  if (e.code === '23503') return ['This record is in use and cannot be deleted', 400];
  if (e.code === '23514') return ['One of the values is not allowed', 400];
  if (e.code === '42501' || /row-level security/i.test(e.message)) return ['You do not have access to this', 403];
  if (e.code === 'P0001') return [e.message, 400];          // our own "raise exception" messages
  if (e.code === 'PGRST116') return ['Not found', 404];
  return [e.message, 500];
};
// Waits for a Supabase query and turns a failure into a clean HTTP error
exports.run = async promise => {
  const { data, error } = await promise;
  if (error) { const [message, status] = friendly(error); throw Object.assign(new Error(message), { status }); }
  return data;
};
exports.fail = (status, message) => Object.assign(new Error(message), { status });
exports.wrap = fn => (req, res, next) => fn(req, res, next).catch(next);
