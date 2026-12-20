// Vercel serverless entry point for the Express API.
// All /api/* requests are rewritten here by vercel.json.
const app = require('../server/server');

module.exports = (req, res) => app(req, res);
