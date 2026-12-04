import { Public, AdminOnly, Protected, CurrentUser, Principal } from '../auth/access';
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode } from '@nestjs/common';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/hall.dto';
@ApiTags('halls') @Controller('halls')
export class HallsController {
 constructor(private readonly service:HallsService) {}
 @AdminOnly() @Post() @ApiResponse({status:201,description:'Created'}) @ApiResponse({status:400,description:'Bad request'}) @ApiResponse({status:409,description:'Conflict'})
 create(@Body() dto:CreateHallDto) { return this.service.create(dto); }
 @Public() @Get() @ApiResponse({status:200,description:'OK'})
 all() { return this.service.findAll(); }
 @Public() @Get(':id') @ApiResponse({status:200,description:'OK'}) @ApiResponse({status:404,description:'Not found'})
 one(@Param('id') id:string) { return this.service.details(id); }
 @AdminOnly() @Delete(':id') @HttpCode(204) @ApiResponse({status:204,description:'No content'}) @ApiResponse({status:404,description:'Not found'}) @ApiResponse({status:409,description:'Conflict'})
 remove(@Param('id') id:string) { return this.service.remove(id); }
}
