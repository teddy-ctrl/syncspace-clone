import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
// Import both builders from the library
const { RtcTokenBuilder, RtcRole, RtmTokenBuilder } = require('agora-token');

@Injectable()
export class AgoraService {
  private readonly logger = new Logger(AgoraService.name);

  constructor(private configService: ConfigService) {}

  /**
   * Creates a 32-bit integer hash from a string.
   * This is required because Agora RTC uids must be 32-bit integers.
   * The same algorithm must be used on the client-side.
   */
  private stringTo32BitInteger(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0; // Convert to 32bit integer
    }
    return Math.abs(hash);
  }

  /**
   * Generates a token for the Real-Time Communication (RTC) service (video/audio).
   * This token is channel-specific and uses an INTEGER UID.
   */
  generateAccessToken(roomName: string, userId: string): string {
    const appId = this.configService.get<string>('AGORA_APP_ID');
    const appCertificate = this.configService.get<string>('AGORA_APP_CERTIFICATE');

    if (!appId || !appCertificate) {
      this.logger.error('Agora RTC credentials are not configured in .env file.');
      throw new Error('Agora credentials not configured');
    }

    const uid = this.stringTo32BitInteger(userId);
    const role = RtcRole.PUBLISHER;
    const expirationTimeInSeconds = 3600; // Token valid for 1 hour
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    this.logger.log(`Generating RTC token for channel "${roomName}" and integer uid: ${uid}`);
    
    return RtcTokenBuilder.buildTokenWithUid(
      appId, appCertificate, roomName, uid, role,
      privilegeExpiredTs, privilegeExpiredTs
    );
  }
  
  /**
   * Generates a token for the Real-Time Messaging (RTM) service (chat, whiteboard, etc.).
   * This token is user-specific and uses a STRING User ID.
   */
  generateRtmToken(userId: string): string {
    const appId = this.configService.get<string>('AGORA_APP_ID');
    const appCertificate = this.configService.get<string>('AGORA_APP_CERTIFICATE');

    if (!appId || !appCertificate) {
      this.logger.error('Agora RTM credentials are not configured in .env file.');
      throw new Error('Agora credentials not configured');
    }

    const expirationTimeInSeconds = 3600; // Token valid for 1 hour
    const currentTimestamp = Math.floor(Date.now() / 1000);
    const privilegeExpiredTs = currentTimestamp + expirationTimeInSeconds;

    this.logger.log(`Generating RTM token for string userId: ${userId}`);

    // This is the correct builder for the RTM SDK version being used.
    return RtmTokenBuilder.buildToken(
      appId,
      appCertificate,
      userId, // RTM token uses the string user ID
      privilegeExpiredTs
    );
  }
}