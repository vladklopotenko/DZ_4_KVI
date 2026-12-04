import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsArray, ArrayNotEmpty, ArrayUnique, IsInt, IsPositive, ValidateNested, IsObject } from 'class-validator';
export class SeatDto {
 @ApiProperty({example:1}) @IsInt() @IsPositive() row: number;
 @ApiProperty({example:2}) @IsInt() @IsPositive() seat: number;
}
export class CreateBookingDto {
 @ApiProperty({type:[SeatDto]}) @IsArray() @ArrayNotEmpty() @IsObject({each:true}) @ValidateNested({each:true}) @Type(()=>SeatDto)
 @ArrayUnique((s: SeatDto)=>s && `${s.row}:${s.seat}`, {message:'seats must not contain duplicate seats'}) seats: SeatDto[];
}
