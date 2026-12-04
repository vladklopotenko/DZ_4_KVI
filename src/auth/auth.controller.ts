import { Controller, Post, Get, Body, HttpCode } from '@nestjs/common';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Public, Protected, CurrentUser, Principal } from './access';
import { RegisterDto, LoginDto, RefreshDto, UserDto, TokenPairDto } from './dto/auth.dto';
@ApiTags('auth') @Controller('auth')
export class AuthController {
 constructor(private readonly auth:AuthService) {}
 @Public() @Post('register') @ApiResponse({status:201,type:UserDto}) @ApiResponse({status:400,description:'Invalid credentials format'}) @ApiResponse({status:409,description:'Email already registered'})
 register(@Body() dto:RegisterDto){return this.auth.register(dto);}
 @Public() @Post('login') @HttpCode(200) @ApiResponse({status:200,type:TokenPairDto}) @ApiResponse({status:400,description:'Invalid body'}) @ApiResponse({status:401,description:'Invalid email or password'})
 login(@Body() dto:LoginDto){return this.auth.login(dto);}
 @Public() @Post('refresh') @HttpCode(200) @ApiResponse({status:200,type:TokenPairDto}) @ApiResponse({status:400,description:'Invalid body'}) @ApiResponse({status:401,description:'Invalid or expired refresh token'})
 refresh(@Body() dto:RefreshDto){return this.auth.refresh(dto.refreshToken);}
 @Protected() @Post('logout') @HttpCode(204) @ApiResponse({status:204,description:'Revoked'}) @ApiResponse({status:400,description:'Invalid body'}) @ApiResponse({status:404,description:'Token not found'})
 logout(@CurrentUser() u:Principal,@Body() dto:RefreshDto){return this.auth.logout(u.id,dto.refreshToken);}
 @Protected() @Get('me') @ApiResponse({status:200,type:UserDto})
 me(@CurrentUser() u:Principal){return this.auth.me(u.id);}
}
