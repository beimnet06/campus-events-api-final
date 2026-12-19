
import {
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: 'http://localhost:5173',
  },
})
export class EventsGateway {
  @WebSocketServer()
  server: Server;

  notifyEventCreated(event: unknown) {
    this.server.emit('eventCreated', event);
  }

  notifyEventUpdated(event: unknown) {
    this.server.emit('eventUpdated', event);
  }
}
