import { Public, AdminOnly, Protected, CurrentUser, Principal } from '../auth/access';
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode } from '@nestjs/common';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { ShowingsService } from './showings.service';
@ApiTags('bookings') @Controller('bookings')
export class BookingsController {
 constructor(private readonly service:ShowingsService) {}
 @AdminOnly() @Get() @ApiResponse({status:200,description:'OK'})
 all() { return this.service.allBookings(); }
 @Protected() @ApiResponse({status:403,description:"Forbidden"}) @Delete(':id') @HttpCode(204) @ApiResponse({status:204,description:'No content'}) @ApiResponse({status:404,description:'Not found'})
 cancel(@Param('id') id:string,@CurrentUser() user:Principal) { return this.service.cancelBooking(id,user); }
 @Protected() @Get('my') @ApiResponse({status:200,description:'Own bookings with showing details'})
 my(@CurrentUser() user:Principal) {return this.service.myBookings(user.id);}
}
