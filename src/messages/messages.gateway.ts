import { WebSocketGateway, SubscribeMessage, MessageBody, OnGatewayConnection, WebSocketServer, ConnectedSocket } from '@nestjs/websockets';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class MessagesGateway{
  constructor(private readonly messagesService: MessagesService) {}

  @WebSocketServer()
  server:Server 

  @SubscribeMessage('joinChat')
    async joinChat(@MessageBody() data: { chatId: number }, @ConnectedSocket() client: Socket) {
    client.join(`chat_${data.chatId}`); 
    console.log(`User joined chat room: chat_${data.chatId}`);
    const messages = await this.messagesService.getMess(data)
    client.emit('history_messages', messages);
  }

  handleConnection(client: Socket) {
    const userId = client.handshake.query.userId;
    if (userId) {
      client.join(`user_${userId}`);
    }
  }

  @SubscribeMessage('createMessage')
  async create(@MessageBody() dto: CreateMessageDto) {
    const mess = await this.messagesService.create(dto);
    this.server.to(`chat_${dto.chatId}`).emit('new_message', mess);
    this.server.to(`user_${dto.friendId}`).emit('update_chat_list', mess);
    return mess;
  }

}
