import { ApiProperty } from '@nestjs/swagger';
import { Max, Min, IsString, IsNotEmpty, IsInt, IsPositive } from 'class-validator';
export class CreateHallDto {
 @ApiProperty({example:'Hall 1'}) @IsString() @IsNotEmpty() name: string;
 @ApiProperty({example:3}) @IsInt() @IsPositive() @Max(2147483647) rows: number;
 @ApiProperty({example:5}) @IsInt() @IsPositive() @Max(2147483647) seatsPerRow: number;
}
