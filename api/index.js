const { AccessToken } = require('livekit-server-sdk');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const { room, username } = req.query;
  if (!room || !username) return res.status(400).json({ error: 'room & username required' });

  const at = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, { identity: username });
  at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });

  res.json({ token: await at.toJwt(), url: process.env.LIVEKIT_URL });
};
