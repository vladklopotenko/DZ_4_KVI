import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Film } from './entities/film.entity';
import { FilmsService } from './films.service';
import { FilmsController } from './films.controller';
@Module({imports:[TypeOrmModule.forFeature([Film])],controllers:[FilmsController],providers:[FilmsService],exports:[FilmsService]})
export class FilmsModule {}
