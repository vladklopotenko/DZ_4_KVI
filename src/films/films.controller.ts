import { Public, AdminOnly, Protected, CurrentUser, Principal } from '../auth/access';
import { Controller, Get, Post, Patch, Delete, Body, Param, Query, HttpCode } from '@nestjs/common';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { FilmsService } from './films.service';
import { CreateFilmDto, UpdateFilmDto } from './dto/film.dto';
@ApiTags('films') @Controller('films')
export class FilmsController {
 constructor(private readonly service:FilmsService) {}
 @AdminOnly() @Post() @ApiResponse({status:201,description:'Created'}) @ApiResponse({status:400,description:'Bad request'})
 create(@Body() dto:CreateFilmDto) { return this.service.create(dto); }
 @Public() @Get() @ApiResponse({status:200,description:'OK'})
 all() { return this.service.findAll(); }
 @Public() @Get(':id') @ApiResponse({status:200,description:'OK'}) @ApiResponse({status:404,description:'Not found'})
 one(@Param('id') id:string) { return this.service.findOne(id); }
 @AdminOnly() @Patch(':id') @ApiResponse({status:200,description:'OK'}) @ApiResponse({status:400,description:'Bad request'}) @ApiResponse({status:404,description:'Not found'})
 update(@Param('id') id:string, @Body() dto:UpdateFilmDto) { return this.service.update(id,dto); }
 @AdminOnly() @Delete(':id') @HttpCode(204) @ApiResponse({status:204,description:'No content'}) @ApiResponse({status:404,description:'Not found'}) @ApiResponse({status:409,description:'Conflict'})
 remove(@Param('id') id:string) { return this.service.remove(id); }
}
