'use strict';

require('./src/infrastructure/env/loadEnv');

console.log('ENV CHECK:', {
  SESSION_SECRET: !!process.env.SESSION_SECRET,
  JWT_SECRET: !!process.env.JWT_SECRET,
  API_SECRET: !!process.env.API_SECRET,
  LOG_KEY: !!process.env.LOG_ENCRYPTION_KEY_BASE64
});

require('module-alias/register');

const securityConfig = require('./src/config/security.config');
securityConfig.validate();

const http = require('http'); // ✅ HTTP statt HTTPS (NGINX übernimmt SSL)
const { Server } = require('socket.io');
const tenantApp = require('./app-tenant');

// ⚙️ Port-Konfiguration
const PORT = Number(process.env.TENANT_PORT || 3002);

// 🧩 HTTP-Server erstellen
const server = http.createServer(tenantApp);

// 🧩 Socket.io-Server (Multi-Tenant ready)
const io = new Server(server, {
  cors: {
    origin: process.env.NODE_ENV === 'production'
      ? /^https:\/\/([a-z0-9-]+)\.kanian\.cloud$/
      : /^https:\/\/([a-z0-9-]+)\.localhost:3002$/,
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// 🔗 App bekommt Zugriff auf Socket.io
tenantApp.set('io', io);

// ✅ Namespace (unverändert)
io.of('/tasks/tickets').on('connection', (socket) => {
  console.log('📡 Tenant Socket verbunden:', socket.id);

  socket.onAny((event, ...args) => {
    console.log('🐛 [Tenant Socket Event]', event, JSON.stringify(args));
  });

  socket.on('requestKanbanRefresh', () => {
    console.log('♻️ Tenant: refreshKanban wird gesendet');
    io.of('/tasks/tickets').emit('refreshKanban');
  });

  socket.on('disconnect', (reason) => {
    console.log('🔌 Tenant Socket getrennt:', socket.id, 'Grund:', reason);
  });
});

// 🌍 DEV only (unverändert)
if (process.env.NODE_ENV === 'development') {
  process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';
}

// 🚀 Start
server.listen(PORT, () => {
  console.log('──────────────────────────────────────────────');
  console.log(`🏢 TENANT läuft auf Port ${PORT}`);
  console.log(`🌐 Hosts: https://<tenant>.kanian.cloud`);
  console.log('🧩 Socket.io Namespace /tasks/tickets aktiv');
  console.log('──────────────────────────────────────────────');
});