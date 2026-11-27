const { Server } = require('socket.io');
const User = require('../models/User');
const { verifyAccessToken } = require('./authTokens');

let io = null;

const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error('Authentication required'));
      const claims = verifyAccessToken(token);
      const user = await User.findById(claims.sub).select('_id role isActive');
      if (!user?.isActive) return next(new Error('Authentication required'));
      socket.data.user = user;
      next();
    } catch (_) { next(new Error('Authentication required')); }
  });
  io.on('connection', (socket) => {
    // Join user specific room
    socket.on('join_user_room', () => {
      socket.join(`user:${socket.data.user._id}`);
    });

    // Join role specific room (e.g. 'role:admin', 'role:volunteer')
    socket.on('join_role_room', () => {
      socket.join(`role:${socket.data.user.role}`);
    });

    socket.on('disconnect', () => {
      // client disconnected
    });
  });

  return io;
};

const getIO = () => {
  return io;
};

// Helper notification emitter
const notifyUser = (userId, notification) => {
  if (io && userId) {
    io.to(`user:${userId}`).emit('notification:new', notification);
  }
};

const notifyRole = (role, event, data) => {
  if (io && role) {
    io.to(`role:${role}`).emit(event, data);
  }
};

const broadcastEvent = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};

module.exports = {
  initSocket,
  getIO,
  notifyUser,
  notifyRole,
  broadcastEvent,
};
