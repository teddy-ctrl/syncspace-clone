import { Module } from '@nestjs/common';
import { ChatGateway } from './chat.gateway';
import { ChatService } from './chat.service';
import { UserModule } from '../user/user.module';

@Module({
  imports: [UserModule], // Import UserModule if ChatService needs it (though it doesn't currently)
  providers: [ChatGateway, ChatService],
})
export class ChatModule {}