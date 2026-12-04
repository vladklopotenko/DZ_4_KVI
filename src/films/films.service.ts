import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Film } from './entities/film.entity';
import { CreateFilmDto, UpdateFilmDto } from './dto/film.dto';
import { pgCode, validId } from '../common/db-errors';
@Injectable()
export class FilmsService {
 constructor(@InjectRepository(Film) private readonly repo:Repository<Film>) {}
 create(dto:CreateFilmDto) { return this.repo.save(this.repo.create(dto)); }
 findAll() { return this.repo.find(); }
 exists(id:string) { return validId(id)?this.repo.existsBy({id}):Promise.resolve(false); }
 async findOne(id:string) { const film=validId(id)?await this.repo.findOneBy({id}):null; if(!film) throw new NotFoundException('Film not found'); return film; }
 async update(id:string,dto:UpdateFilmDto) { const film=await this.findOne(id); if(Object.keys(dto).length) { const result=await this.repo.update(id,dto); if(!result.affected) throw new NotFoundException('Film not found'); } return this.findOne(id); }
 async remove(id:string) { await this.findOne(id); try { const r=await this.repo.delete(id); if(!r.affected) throw new NotFoundException('Film not found'); } catch(e) { if(pgCode(e)==='23503') throw new ConflictException('Film has showings'); throw e; } }
}
