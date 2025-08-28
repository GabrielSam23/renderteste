const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const path = require("path");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let clients = new Set();

wss.on("connection", (ws) => {
  clients.add(ws);
  console.log("Novo cliente conectado. Total:", clients.size);

  // Atualiza todos os clientes
  broadcast();

  ws.on("close", () => {
    clients.delete(ws);
    console.log("Cliente saiu. Total:", clients.size);
    broadcast();
  });
});

function broadcast() {
  const message = JSON.stringify({ online: clients.size });
  for (let client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  }
}

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log("Servidor rodando na porta", PORT));
