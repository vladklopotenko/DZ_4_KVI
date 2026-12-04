import { Injectable, BadRequestException, ConflictException, UnauthorizedException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { DataSource, EntityManager, Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomBytes, createHash } from 'node:crypto';
import { User } from './entities/user.entity';
import { RefreshToken } from './entities/refresh-token.entity';
import { RegisterDto, LoginDto, UserDto, TokenPairDto } from './dto/auth.dto';
import { pgCode } from '../common/db-errors';
const hashToken=(token:string)=>createHash('sha256').update(token).digest('hex');
@Injectable()
export class AuthService {
 // Dummy bcrypt hash prevents an immediate return for an unknown account.
 private readonly dummyHash=bcrypt.hash('unused-dummy-password',12);
 constructor(@InjectRepository(User) private readonly users:Repository<User>, @InjectRepository(RefreshToken) private readonly tokens:Repository<RefreshToken>,private readonly db:DataSource,private readonly config:ConfigService,private readonly jwt:JwtService) {}
 async register(dto:RegisterDto) {
  if(Buffer.byteLength(dto.password,'utf8')>72) throw new BadRequestException('Password must not exceed 72 UTF-8 bytes');
  const passwordHash=await bcrypt.hash(dto.password,12);
  try {return new UserDto(await this.users.save(this.users.create({email:dto.email,passwordHash,role:'user'})));}
  catch(e){if(pgCode(e)==='23505') throw new ConflictException('Email already registered');throw e;}
 }
 async login(dto:LoginDto) {
  const u=await this.users.createQueryBuilder('u').addSelect('u.passwordHash').where('u.email = :email',{email:dto.email}).getOne();
  const ok=await bcrypt.compare(Buffer.byteLength(dto.password,'utf8')<=72?dto.password:'',u?.passwordHash??await this.dummyHash);
  if(!u||!ok||Buffer.byteLength(dto.password,'utf8')>72) throw new UnauthorizedException('Invalid email or password');
  return this.db.transaction(m=>this.issue(m,u));
 }
 private async issue(m:EntityManager,u:User) {
  const refreshToken=randomBytes(48).toString('base64url');
  const accessToken=await this.jwt.signAsync({sub:u.id,role:u.role});
  await m.getRepository(RefreshToken).insert({userId:u.id,tokenHash:hashToken(refreshToken),expiresAt:new Date(Date.now()+this.config.getOrThrow<number>('REFRESH_TOKEN_TTL_SECONDS')*1000)});
  return new TokenPairDto(accessToken,refreshToken);
 }
 async refresh(token:string) {
  return this.db.transaction(async m=>{
   const result=await m.getRepository(RefreshToken).createQueryBuilder().delete().where('token_hash = :hash AND expires_at > now()',{hash:hashToken(token)}).returning('user_id').execute();
   const userId=result.raw[0]?.user_id as string|undefined;
   if(!userId) throw new UnauthorizedException('Invalid or expired refresh token');
   const u=await m.getRepository(User).findOneBy({id:userId});
   if(!u) throw new UnauthorizedException('Invalid or expired refresh token');
   return this.issue(m,u);
  });
 }
 async logout(id:string,token:string) {
  const result=await this.tokens.delete({userId:id,tokenHash:hashToken(token)});
  if(!result.affected) throw new NotFoundException('Refresh token not found');
 }
 async me(id:string) {const u=await this.users.findOneBy({id});if(!u) throw new UnauthorizedException();return new UserDto(u);}
}
