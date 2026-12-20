const { anon, asUser, fail } = require('../utils/db');
// auth() = any active logged-in user.  auth('admin','manager') = only those roles.
exports.auth = (...roles) => async (req, res, next) => {
  try {
    const token = (req.headers.authorization || '').split(' ')[1];
    if (!token) throw fail(401, 'Please log in');
    const { data, error } = await anon.auth.getUser(token);
    if (error || !data.user) throw fail(401, 'Session expired. Please log in again');
    const db = asUser(token);
    const { data: profile } = await db.from('profiles').select('*').eq('id', data.user.id).single();
    if (!profile || !profile.active) throw fail(401, 'This account is inactive');
    if (roles.length && !roles.includes(profile.role)) throw fail(403, 'You do not have access to this');
    req.db = db; req.user = profile; next();
  } catch (e) { next(e); }
};
exports.STAFF = ['admin', 'manager', 'receptionist', 'housekeeping'];
exports.FRONT = ['admin', 'manager', 'receptionist'];
exports.MGMT = ['admin', 'manager'];
