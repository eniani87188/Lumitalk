import "dotenv/config";
import express from "express";
import cors from "cors";
import { AccessToken } from "livekit-server-sdk";
import { nanoid } from "nanoid";

const app = express();
app.use(cors());
app.use(express.json());
const rooms = new Map();
app.get("/health", (_, r) => r.json({ ok: true }));
app.get("/api/rooms", (_, r) => r.json([...rooms.values()].filter(x => !x.isPrivate).map(({ passcode, ...x }) => x)));
app.post("/api/rooms", (q, r) => {
  let { name, host, isPrivate = false, passcode = "" } = q.body || {};
  if (!name?.trim() || !host?.trim()) return r.status(400).json({ error: "Nama room dan host wajib." });
  if (isPrivate && String(passcode).length < 4) return r.status(400).json({ error: "Kode minimal 4 karakter." });
  let x = { id: nanoid(10), name: name.trim().slice(0, 40), host: host.trim().slice(0, 24), isPrivate: !!isPrivate, passcode: isPrivate ? String(passcode) : "", count: 0 };
  rooms.set(x.id, x);
  let { passcode: _, ...safe } = x;
  r.status(201).json(safe);
});
app.post("/api/token", async (q, r) => {
  try {
    let { LIVEKIT_API_KEY: key, LIVEKIT_API_SECRET: secret } = process.env;
    if (!key || !secret) return r.status(503).json({ error: "Kredensial LiveKit belum diatur di server." });
    let { roomId, identity, passcode = "" } = q.body || {}, x = rooms.get(roomId);
    if (!x) return r.status(404).json({ error: "Room tidak ditemukan." });
    if (x.isPrivate && String(passcode) !== x.passcode) return r.status(403).json({ error: "Kode room salah." });
    if (!identity?.trim()) return r.status(400).json({ error: "Nama pengguna wajib." });
    let at = new AccessToken(key, secret, { identity: identity.trim().slice(0, 24) + "-" + nanoid(5), name: identity.trim().slice(0, 24), ttl: "2h" });
    at.addGrant({ roomJoin: true, room: x.id, canPublish: true, canSubscribe: true, canPublishData: true });
    r.json({ token: await at.toJwt(), url: process.env.LIVEKIT_URL, room: { id: x.id, name: x.name, host: x.host } });
  } catch (e) { console.error(e); r.status(500).json({ error: "Gagal membuat token." }); }
});

export default app;
