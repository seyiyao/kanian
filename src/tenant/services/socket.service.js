// src/tenant/services/socket.service.js
let io = null;

function initSocket(server) {
  const { Server } = require('socket.io');

  io = new Server(server, {
    cors: {
      origin: true,
      credentials: true
    }
  });

  // Namespace für Tickets
  const ticketNamespace = io.of('/tasks/tickets');

  ticketNamespace.on('connection', socket => {
    console.log('🔌 Ticket-Socket verbunden:', socket.id);

    socket.on('joinTenant', tenantSlug => {
      if (!tenantSlug) {
        console.warn(`⚠️ Socket ${socket.id} joinTenant ohne tenantSlug`);
        return;
      }
    
      socket.join(tenantSlug);
      console.log(`🏷️ Socket ${socket.id} joined tenant ${tenantSlug}`);
    });
    
  });

  return io;
}

function emitToTenant(tenantSlug, event, payload) {
  if (!io) return;
  io.of('/tasks/tickets').to(tenantSlug).emit(event, payload);
}

module.exports = {
  initSocket,
  emitToTenant
};
