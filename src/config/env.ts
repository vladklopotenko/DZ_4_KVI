import { plainToInstance, Transform } from 'class-transformer';
import { IsInt, IsString, IsNotEmpty, Min, Max, IsEmail, MinLength, MaxLength, validateSync } from 'class-validator';
export class Environment {
 @IsString() @MinLength(32) JWT_SECRET:string;
 @Transform(({value})=>typeof value==='string' && /^\d+$/.test(value)?Number(value):value) @IsInt() @Min(60) @Max(3600) ACCESS_TOKEN_TTL_SECONDS:number;
 @Transform(({value})=>typeof value==='string' && /^\d+$/.test(value)?Number(value):value) @IsInt() @Min(86400) @Max(7776000) REFRESH_TOKEN_TTL_SECONDS:number;
 @Transform(({value})=>typeof value==='string'?value.trim().toLowerCase():value) @IsEmail() ADMIN_EMAIL:string;
 @IsString() @MinLength(8) @MaxLength(72) ADMIN_PASSWORD:string;
 @Transform(({value})=>typeof value==='string' && /^\d+$/.test(value)?Number(value):value) @IsInt() @Min(1) @Max(65535) PORT=3000;
 @IsString() @IsNotEmpty() DB_HOST: string;
 @Transform(({value})=>typeof value==='string' && /^\d+$/.test(value)?Number(value):value) @IsInt() @Min(1) @Max(65535) DB_PORT: number;
 @IsString() @IsNotEmpty() DB_USER: string;
 @IsString() @IsNotEmpty() DB_PASSWORD: string;
 @IsString() @IsNotEmpty() DB_NAME: string;
}
export function validateEnv(raw: Record<string,unknown>): Environment {
 const env=plainToInstance(Environment,raw);
 const errors=validateSync(env,{whitelist:true});
 if(errors.length) throw new Error('Invalid configuration: '+errors.map(e=>e.property).join(', '));
 return env;
}
