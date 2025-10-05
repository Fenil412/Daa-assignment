import { Server } from 'socket.io';

let ioInstance: Server | null = null;

export function initSockets(io: Server) {
  ioInstance = io;
  io.on('connection', (socket) => {
    socket.emit('connected', { ok: true });
  });
}

export function broadcast(event: string, payload: unknown) {
  if (ioInstance) ioInstance.emit(event, payload);
}
