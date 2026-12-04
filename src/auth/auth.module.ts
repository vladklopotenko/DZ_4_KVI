import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { AuthGuard, RolesGuard } from './auth.guard';
@Module({imports:[TypeOrmModule.forFeature([User,RefreshToken]),JwtModule.registerAsync({inject:[ConfigService],useFactory:(c:ConfigService)=>({secret:c.getOrThrow<string>('JWT_SECRET'),signOptions:{algorithm:'HS256',expiresIn:c.getOrThrow<number>('ACCESS_TOKEN_TTL_SECONDS')}})})],controllers:[AuthController],providers:[AuthService,{provide:APP_GUARD,useClass:AuthGuard},{provide:APP_GUARD,useClass:RolesGuard}],exports:[AuthService]})
export class AuthModule {}
