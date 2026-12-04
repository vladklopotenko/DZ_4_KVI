import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PUBLIC, ROLES, Principal } from './access';
import { Role } from './entities/user.entity';
import { validId } from '../common/db-errors';
@Injectable()
export class AuthGuard implements CanActivate {
 constructor(private readonly reflector:Reflector,private readonly jwt:JwtService) {}
 async canActivate(ctx:ExecutionContext):Promise<boolean> {
  if(this.reflector.getAllAndOverride<boolean>(PUBLIC,[ctx.getHandler(),ctx.getClass()])) return true;
  const request=ctx.switchToHttp().getRequest();
  const header=request.headers.authorization;
  const match=typeof header==='string'?/^Bearer ([^\s]+)$/i.exec(header):null;
  if(!match) throw new UnauthorizedException('Invalid or missing access token');
  try {
   const p=await this.jwt.verifyAsync<{sub:string;role:Role;exp:number}>(match[1],{algorithms:['HS256']});
   if(typeof p.sub!=='string'||!validId(p.sub)||!['user','admin'].includes(p.role)||typeof p.exp!=='number') throw new Error('Invalid claims');
   request.user={id:p.sub,role:p.role} satisfies Principal;
   return true;
  } catch {throw new UnauthorizedException('Invalid or missing access token');}
 }
}
@Injectable()
export class RolesGuard implements CanActivate {
 constructor(private readonly reflector:Reflector) {}
 canActivate(ctx:ExecutionContext):boolean {
  const roles=this.reflector.getAllAndOverride<Role[]>(ROLES,[ctx.getHandler(),ctx.getClass()]);
  if(!roles?.length) return true;
  const user=ctx.switchToHttp().getRequest().user as Principal|undefined;
  if(!user) throw new UnauthorizedException();
  if(!roles.includes(user.role)) throw new ForbiddenException('Insufficient role');
  return true;
 }
}
