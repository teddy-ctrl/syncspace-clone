import { Injectable, UnauthorizedException, Logger } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { UserService } from '../user/user.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  private readonly logger = new Logger(JwtStrategy.name);

  constructor(configService: ConfigService, private userService: UserService) {
    const secret = configService.get<string>('JWT_SECRET');
    if (!secret) throw new Error('JWT_SECRET not set in environment variables');
    
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret,
    });
  }

  async validate(payload: { sub: string; email: string; name: string }) {
    this.logger.log('--- JWT Validation Step ---');
    this.logger.debug('Payload received from JWT:', payload);
    
    if (!payload || !payload.sub) {
        this.logger.error('JWT payload is invalid or missing "sub" (user ID).');
        throw new UnauthorizedException('Invalid token payload.');
    }

    const user = await this.userService.findById(payload.sub);
    if (!user) {
      this.logger.warn(`User with ID ${payload.sub} not found in database.`);
      throw new UnauthorizedException('User not found');
    }
    
    // This is what becomes `req.user` in protected routes
    const userPayload = { id: payload.sub, email: payload.email, name: payload.name };
    this.logger.debug('Successfully validated. Attaching this payload to request:', userPayload);

    return userPayload;
  }
}