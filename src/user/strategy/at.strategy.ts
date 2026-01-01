import { Injectable } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";


@Injectable()
export class AtStrategy extends PassportStrategy(Strategy,'jwt-at'){
    constructor(){
        super({
            jwtFromRequest:ExtractJwt.fromAuthHeaderAsBearerToken(),
            secretOrKey:"jwt-at"
        })
    }
    validate(payload:any) {
        return payload
    }
}