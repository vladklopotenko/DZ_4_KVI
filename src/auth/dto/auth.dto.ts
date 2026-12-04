import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength, MaxLength, IsNotEmpty } from 'class-validator';
import { Transform } from 'class-transformer';
import { Role } from '../entities/user.entity';
export class RegisterDto {
 @ApiProperty({example:'visitor@example.com'}) @Transform(({value})=>typeof value==='string'?value.trim().toLowerCase():value) @IsEmail() @MaxLength(254) email:string;
 @ApiProperty({minLength:8,writeOnly:true}) @IsString() @MinLength(8) @MaxLength(72) password:string;
}
export class LoginDto {
 @ApiProperty() @Transform(({value})=>typeof value==='string'?value.trim().toLowerCase():value) @IsString() email:string;
 @ApiProperty({writeOnly:true}) @IsString() password:string;
}
export class RefreshDto {
 @ApiProperty({writeOnly:true}) @IsString() @IsNotEmpty() @MaxLength(512) refreshToken:string;
}
export class UserDto {
 @ApiProperty() id:string;
 @ApiProperty() email:string;
 @ApiProperty({enum:['user','admin']}) role:Role;
 constructor(u:{id:string;email:string;role:Role}) { this.id=u.id;this.email=u.email;this.role=u.role; }
}
export class TokenPairDto {
 @ApiProperty() accessToken:string;
 @ApiProperty() refreshToken:string;
 constructor(accessToken:string,refreshToken:string) {this.accessToken=accessToken;this.refreshToken=refreshToken;}
}
