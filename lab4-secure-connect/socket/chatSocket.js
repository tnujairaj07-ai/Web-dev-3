const appEvents = require('../events/appEvents');

const setupChatSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    // Join a chat room (e.g., "general")
    socket.on('joinRoom', (room = 'general') => {
      socket.join(room);
      console.log(`${socket.id} joined room ${room}`);
    });

    // Broadcast message to everyone in the room
    socket.on('chatMessage', ({ room = 'general', username = 'Anonymous', message }) => {
      if (!message) return;

      console.log(`[${room}] ${username}: ${message}`);
      appEvents.emit('chatMessageSent', { room, username });

      io.to(room).emit('message', {
        room,
        username,
        message,
        senderId: socket.id,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};

module.exports = setupChatSocket;