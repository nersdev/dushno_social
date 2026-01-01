import { ForbiddenException, Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { Request } from "express";
import { ExtractJwt, Strategy } from "passport-jwt";


@Injectable()
export class RtStrategy extends PassportStrategy(Strategy, 'jwt-rt') {
    constructor() {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey: "jwt-rt",
            // ОБЯЗАТЕЛЬНО: разрешаем передачу request в метод validate
            passReqToCallback: true, 
        });
    }

    // Теперь первым аргументом действительно придет Request
    validate(req: Request, payload: any) {
        const refreshToken = req.get('Authorization')?.replace('Bearer ', '').trim();
        
        // Если токен не нашелся, можно кинуть ошибку здесь
        if (!refreshToken) throw new ForbiddenException('Refresh token missing');

        return {
            ...payload,
            refreshToken,
        };
    }
}