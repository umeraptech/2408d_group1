let io = null;

const initSocket = (server) => {
  const { Server } = require('socket.io');
  io = new Server(server, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PUT', 'DELETE']
    }
  });

  io.on('connection', (socket) => {
    // console.log(`[Socket Connected]: ${socket.id}`);

    // Join personal user room
    socket.on('join:user', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
        // console.log(`Socket ${socket.id} joined user:${userId}`);
      }
    });

    // Join role room (e.g. role:admin, role:exhibitor)
    socket.on('join:role', (role) => {
      if (role) {
        socket.join(`role:${role}`);
      }
    });

    // Join expo room (for floor plan live sync)
    socket.on('join:expo', (expoId) => {
      if (expoId) {
        socket.join(`expo:${expoId}`);
        // console.log(`Socket ${socket.id} joined expo:${expoId}`);
      }
    });

    socket.on('leave:expo', (expoId) => {
      if (expoId) {
        socket.leave(`expo:${expoId}`);
      }
    });

    socket.on('disconnect', () => {
      // console.log(`[Socket Disconnected]: ${socket.id}`);
    });
  });

  return io;
};

const getIO = () => {
  return io;
};

module.exports = { initSocket, getIO };
