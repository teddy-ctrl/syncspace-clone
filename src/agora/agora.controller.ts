import { Controller, Get, Query, UseGuards, Req, BadRequestException, Logger } from '@nestjs/common';
import { AgoraService } from './agora.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Request } from 'express';

@Controller('agora')
export class AgoraController {
  private readonly logger = new Logger(AgoraController.name);
  constructor(private readonly agoraService: AgoraService) {}

  @UseGuards(JwtAuthGuard)
  @Get('token')
  getToken(@Req() req: Request, @Query('roomName') roomName: string) {
    const user = req.user as { id: string; name: string };
    if (!roomName || !user || !user.id) {
      throw new BadRequestException('Invalid request data');
    }
    const token = this.agoraService.generateAccessToken(roomName, user.id);
    return { token };
  }

  @UseGuards(JwtAuthGuard)
  @Get('rtm-token')
  getRtmToken(@Req() req: Request) {
    const user = req.user as { id: string };
    if (!user || !user.id) {
      throw new BadRequestException('Invalid user data');
    }
    const token = this.agoraService.generateRtmToken(user.id);
    return { token };
  }
}