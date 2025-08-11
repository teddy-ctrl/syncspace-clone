import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  async saveMessage(content: string, authorId: string, roomId: string) {
    return this.prisma.message.create({
      data: { content, authorId, roomId },
      // Include author details to send back to the client
      include: { author: { select: { id: true, name: true } } },
    });
  }
}