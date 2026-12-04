import { Public, AdminOnly, Protected, CurrentUser, Principal } from '../auth/access';
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode } from '@nestjs/common';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { ShowingsService } from './showings.service';
import { CreateShowingDto, ShowingQueryDto } from './dto/showing.dto';
import { ShowingPageDto } from './dto/showing-page.dto';
import { CreateBookingDto } from './dto/booking.dto';
@ApiTags('showings') @Controller('showings')
export class ShowingsController {
 constructor(private readonly service:ShowingsService) {}
 @AdminOnly() @Post() @ApiResponse({status:201,description:'Created'}) @ApiResponse({status:400,description:'Bad request'})
 create(@Body() dto:CreateShowingDto) { return this.service.create(dto); }
 @Public() @Get() @ApiResponse({status:200,description:'OK',type:ShowingPageDto}) @ApiResponse({status:400,description:'Bad request'})
 all(@Query() q:ShowingQueryDto) { return this.service.findAll(q); }
 @Public() @Get(':id') @ApiResponse({status:200,description:'OK'}) @ApiResponse({status:404,description:'Not found'})
 one(@Param('id') id:string) { return this.service.details(id); }
 @Public() @Get(':id/seats') @ApiResponse({status:200,description:'OK'}) @ApiResponse({status:404,description:'Not found'})
 seats(@Param('id') id:string) { return this.service.seats(id); }
 @Protected() @Post(':id/bookings') @ApiResponse({status:201,description:'Created'}) @ApiResponse({status:400,description:'Bad request'}) @ApiResponse({status:404,description:'Not found'}) @ApiResponse({status:409,description:'Conflict'})
 book(@Param('id') id:string, @Body() dto:CreateBookingDto,@CurrentUser() user:Principal) { return this.service.createBooking(id,dto,user.id); }
 @AdminOnly() @Get(':id/bookings') @ApiResponse({status:200,description:'OK'}) @ApiResponse({status:404,description:'Not found'})
 bookings(@Param('id') id:string) { return this.service.showingBookings(id); }
}
