// strategy/rt-cookie.strategy.ts
import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-jwt';
import { Request } from 'express';

@Injectable()
export class RtCookieStrategy extends PassportStrategy(Strategy, 'jwt-rt-cookie') {
  constructor() {
    super({
      jwtFromRequest: (req: Request) => {
        return req.cookies?.refreshToken || null;
      },
      secretOrKey: 'jwt-rt',
      passReqToCallback: true,
    });
  }

  validate(req: Request, payload: any) {
    const refreshToken = req.cookies?.refreshToken;
    
    return {
      ...payload,
      refreshToken, 
    };
  }
}
