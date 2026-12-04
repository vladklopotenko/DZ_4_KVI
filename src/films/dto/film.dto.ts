import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Max, Min, IsString, IsInt, IsPositive, IsNotEmpty, ValidateIf } from 'class-validator';
export class CreateFilmDto {
 @ApiProperty({example:'Interstellar'}) @IsString() @IsNotEmpty() title: string;
 @ApiProperty({example:169}) @IsInt() @IsPositive() @Max(2147483647) durationMinutes: number;
 @ApiProperty({example:2014}) @IsInt() @Min(-2147483648) @Max(2147483647) releaseYear: number;
}
export class UpdateFilmDto {
 @ApiPropertyOptional() @ValidateIf((_,v)=>v!==undefined) @IsString() @IsNotEmpty() title?: string;
 @ApiPropertyOptional() @ValidateIf((_,v)=>v!==undefined) @IsInt() @IsPositive() @Max(2147483647) durationMinutes?: number;
 @ApiPropertyOptional() @ValidateIf((_,v)=>v!==undefined) @IsInt() @Min(-2147483648) @Max(2147483647) releaseYear?: number;
}
