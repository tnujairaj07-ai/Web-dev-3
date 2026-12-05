const EventEmitter = require('events');

class AppEmitter extends EventEmitter {}
const appEvents = new AppEmitter();

appEvents.on('userRegistered', (user) => {
  console.log(`[event] New user registered: ${user.username} (${user.email})`);
});

appEvents.on('userLoggedIn', (user) => {
  console.log(`[event] User logged in: ${user.username} [role: ${user.role}]`);
});

appEvents.on('noteCreated', ({ userId, noteTitle }) => {
  console.log(`[event] Note "${noteTitle}" created by user ${userId}`);
});

appEvents.on('chatMessageSent', ({ room, username }) => {
  console.log(`[event] Real-time message dispatched in room "${room}" by ${username}`);
});

module.exports = appEvents;