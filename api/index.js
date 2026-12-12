const express = require('express');
const cors = require('cors');
const { AccessToken } = require('livekit-server-sdk');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/token', async (req, res) => {
  const { room, username } = req.query;
  if (!room || !username) return res.status(400).json({ error: 'room & username required' });
  const at = new AccessToken(process.env.LIVEKIT_API_KEY, process.env.LIVEKIT_API_SECRET, { identity: username });
  at.addGrant({ roomJoin: true, room, canPublish: true, canSubscribe: true });
  res.json({ token: await at.toJwt(), url: process.env.LIVEKIT_URL });
});

app.get('/', (req, res) => res.json({ ok: true }));

module.exports = app;
