import { ApiProperty } from '@nestjs/swagger';
export class ShowingViewDto {
 @ApiProperty({format:'uuid'}) id:string;
 @ApiProperty({type:String,format:'date-time'}) startsAt:Date;
 @ApiProperty({example:12500}) price:number;
 @ApiProperty() filmTitle:string;
 @ApiProperty() hallName:string;
}
export class ShowingPageDto {
 @ApiProperty({type:[ShowingViewDto]}) items:ShowingViewDto[];
 @ApiProperty() total:number;
 @ApiProperty({example:1}) page:number;
 @ApiProperty({example:10}) limit:number;
}
