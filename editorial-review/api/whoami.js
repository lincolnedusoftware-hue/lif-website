// Returns the signed-in reviewer's name, so the review form can fill it in.
module.exports = (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  let name = '';
  const h = req.headers.authorization || '';
  if (h.startsWith('Basic ')) {
    const raw = Buffer.from(h.slice(6), 'base64').toString('utf8');
    name = raw.slice(0, raw.indexOf(':'));
  }
  res.status(200).json({ name });
};
