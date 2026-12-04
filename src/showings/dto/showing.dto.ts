import { Transform } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Max, Min, IsString, IsNotEmpty, IsInt, IsPositive, IsISO8601, Matches, IsOptional } from 'class-validator';
export class CreateShowingDto {
 @ApiProperty() @IsString() @IsNotEmpty() filmId: string;
 @ApiProperty() @IsString() @IsNotEmpty() hallId: string;
 @ApiProperty({example:'2099-12-01T18:00:00Z'}) @IsISO8601({strict:true,strictSeparator:true}) @Matches(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/) startsAt: string;
 @ApiProperty({example:12500}) @IsInt() @IsPositive() @Max(2147483647) price: number;
}
export class ShowingQueryDto {
 @ApiPropertyOptional({default:1,minimum:1,maximum:2147483647}) @IsOptional() @Transform(({value})=>typeof value==='string' && /^\d+$/.test(value)?Number(value):value) @IsInt() @Min(1) @Max(2147483647) page?:number;
 @ApiPropertyOptional({default:10,minimum:1,maximum:100}) @IsOptional() @Transform(({value})=>typeof value==='string' && /^\d+$/.test(value)?Number(value):value) @IsInt() @Min(1) @Max(100) limit?:number;
 @ApiPropertyOptional() @IsOptional() @IsString() filmId?: string;
 @ApiPropertyOptional({example:'2099-12-01'}) @IsOptional() @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsISO8601({strict:true}) date?: string;
}
