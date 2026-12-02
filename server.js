const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
const PORT = process.env.PORT || 3000;

app.use(express.static("public"));
app.get("/health", (_req, res) => res.json({ ok: true }));

const players = new Map();
const cleanName = (value) => String(value || "Bezoeker").replace(/[<>]/g, "").trim().slice(0, 18) || "Bezoeker";

io.on("connection", (socket) => {
  socket.emit("welcome", { id: socket.id, players: [...players.values()] });

  socket.on("join", (data = {}) => {
    const player = {
      id: socket.id,
      name: cleanName(data.name),
      x: 0, y: 0, z: 8,
      rotation: 0,
      color: ["#37a2ff", "#ffb84d", "#8c78ff", "#35c99a", "#ff6b82"][Math.floor(Math.random()*5)]
    };
    players.set(socket.id, player);
    socket.emit("joined", player);
    socket.broadcast.emit("player-joined", player);
  });

  socket.on("move", (data = {}) => {
    const p = players.get(socket.id);
    if (!p) return;
    const x = Number(data.x), z = Number(data.z), rotation = Number(data.rotation);
    if (![x,z,rotation].every(Number.isFinite)) return;
    p.x = Math.max(-180, Math.min(180, x));
    p.z = Math.max(-180, Math.min(180, z));
    p.rotation = rotation;
    socket.broadcast.emit("player-moved", p);
  });

  socket.on("disconnect", () => {
    players.delete(socket.id);
    socket.broadcast.emit("player-left", socket.id);
  });
});

server.listen(PORT, "0.0.0.0", () => console.log(`Virtuele Stad draait op poort ${PORT}`));