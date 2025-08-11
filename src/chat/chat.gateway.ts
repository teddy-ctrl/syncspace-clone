import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { Logger } from '@nestjs/common';

@WebSocketGateway({ cors: { origin: 'http://localhost:3000', credentials: true } })
export class ChatGateway implements OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(ChatGateway.name);

  constructor(private readonly chatService: ChatService) {}

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('joinRoom')
  handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() roomName: string,
  ) {
    this.logger.log(`Client ${client.id} joining room: ${roomName}`);
    client.join(roomName);
  }

  // ADDED: Handler for when a client explicitly leaves a room
  @SubscribeMessage('leaveRoom')
  handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() roomName: string,
  ) {
    this.logger.log(`Client ${client.id} leaving room: ${roomName}`);
    client.leave(roomName);
  }

  @SubscribeMessage('sendMessage')
  async handleMessage(
    @MessageBody()
    payload: {
      roomName: string;
      message: string;
      authorId: string;
    },
  ) {
    this.logger.log(`Message received for room ${payload.roomName}`);
    const savedMessage = await this.chatService.saveMessage(
      payload.message,
      payload.authorId,
      payload.roomName,
    );
    // Broadcast the new message to all clients in the room
    this.server.to(payload.roomName).emit('newMessage', savedMessage);
  }
}