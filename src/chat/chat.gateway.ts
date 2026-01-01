import { WebSocketGateway, SubscribeMessage, MessageBody, OnGatewayConnection, WebSocketServer, ConnectedSocket } from '@nestjs/websockets';
import { ChatService } from './chat.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class ChatGateway implements OnGatewayConnection {
  constructor(private readonly chatService: ChatService) {}

  @WebSocketServer()
  server:Server

  async handleConnection(client: Socket) {
    const userId = client.handshake.query.userId; 
    if (userId) {
      client.join(`user_${userId}`);
      console.log(`user_${userId} joined their personal room`);
    }
  }

  @SubscribeMessage('createChat')
  async create(@MessageBody() createChatDto: CreateChatDto, @ConnectedSocket() client:Socket) {
    console.log('Пришел запрос createChat:', createChatDto);
    console.log('Тип friendId:', typeof createChatDto.friendId);
    let chat = await this.chatService.create(createChatDto);
    let data = JSON.stringify(chat)
    this.server.to(`user_${createChatDto.friendId}`).emit('new_chat',data)
    this.server.to(`user_${createChatDto.authorId}`).emit('new_chat',data)
  }

  @SubscribeMessage('findAllChat')
  async findAll(@MessageBody() payload: { authorId: number }) {
    const chats = await this.chatService.findAll(payload.authorId);
    this.server.to(`user_${payload.authorId}`).emit('all_chat', chats);
  }
  
}
