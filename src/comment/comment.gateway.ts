import { WebSocketGateway, SubscribeMessage, MessageBody, WebSocketServer, OnGatewayConnection, OnGatewayDisconnect, ConnectedSocket } from '@nestjs/websockets';
import { CommentService } from './comment.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*' }, 
})
export class CommentGateway implements OnGatewayConnection,OnGatewayDisconnect {
  constructor(private readonly commentService: CommentService) {}

  @WebSocketServer()
  server:Server

  handleConnection(client: Socket) {
    console.log('in ',client.id);  
  }

  handleDisconnect(client: Socket) {
    console.log('out ',client.id);
  }

  @SubscribeMessage('joinComments')
  async handleJoin(@MessageBody() data: { postId: number }, @ConnectedSocket() client: Socket) {
    const roomId = `post_${data.postId}`;
    client.join(roomId);
    
    const comments = await this.commentService.findAll(Number(data.postId));
    const count = await this.commentService.count(Number(data.postId));

    client.emit('all_comments', comments);
    client.emit('comment_count', count);
  }

  @SubscribeMessage('createComment')
  async create(@MessageBody() dto: CreateCommentDto) {
    const comment = await this.commentService.create(dto);
    const roomId = `post_${dto.postId}`;
    
    const count = await this.commentService.count(Number(dto.postId));

    this.server.to(roomId).emit('new_comment', comment);
    this.server.to(roomId).emit('comment_count', count);
  }

  @SubscribeMessage('findAllComment')
  async findAll(@MessageBody() postId:string, @ConnectedSocket() clinet:Socket) {
    let comments = await this.commentService.findAll(+postId);
    clinet.join(postId)
    let data = JSON.stringify(comments)
    this.server.to(postId).emit("findAll",data)
  }

  @SubscribeMessage('count')
  async count(@MessageBody() postId:string, @ConnectedSocket() clinet:Socket){
    let comment = await this.commentService.count(+postId)
    clinet.join(postId)
    this.server.to(postId).emit("count",`${comment}`)
  }

}
