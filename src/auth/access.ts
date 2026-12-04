import { SetMetadata, createParamDecorator, ExecutionContext, applyDecorators } from '@nestjs/common';
import { ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { Role } from './entities/user.entity';
export interface Principal { id:string; role:Role }
export const PUBLIC='cinema:public', ROLES='cinema:roles';
export const Public=()=>SetMetadata(PUBLIC,true);
export const Roles=(...roles:Role[])=>SetMetadata(ROLES,roles);
export const CurrentUser=createParamDecorator((_data:unknown,ctx:ExecutionContext):Principal=>ctx.switchToHttp().getRequest().user);
export const Protected=()=>applyDecorators(ApiBearerAuth(),ApiResponse({status:401,description:'Unauthorized'}));
export const AdminOnly=()=>applyDecorators(Roles('admin'),Protected(),ApiResponse({status:403,description:'Forbidden'}));
