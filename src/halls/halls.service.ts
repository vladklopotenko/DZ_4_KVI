import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hall } from './entities/hall.entity';
import { CreateHallDto } from './dto/hall.dto';
import { pgCode, validId } from '../common/db-errors';
@Injectable()
export class HallsService {
 constructor(@InjectRepository(Hall) private readonly repo:Repository<Hall>) {}
 async create(dto:CreateHallDto) { try { return await this.repo.save(this.repo.create(dto)); } catch(e) { if(pgCode(e)==='23505') throw new ConflictException('Hall name already exists'); throw e; } }
 findAll() { return this.repo.find(); }
 exists(id:string) { return validId(id)?this.repo.existsBy({id}):Promise.resolve(false); }
 async findOne(id:string) { const hall=validId(id)?await this.repo.findOneBy({id}):null; if(!hall) throw new NotFoundException('Hall not found'); return hall; }
 generateSeats(h:Hall) { const seats:{row:number;seat:number}[]=[]; for(let row=1;row<=h.rows;row++) for(let seat=1;seat<=h.seatsPerRow;seat++) seats.push({row,seat}); return seats; }
 async details(id:string) { const h=await this.findOne(id); return {...h,seats:this.generateSeats(h)}; }
 async remove(id:string) { await this.findOne(id); try { const r=await this.repo.delete(id); if(!r.affected) throw new NotFoundException('Hall not found'); } catch(e) { if(pgCode(e)==='23503') throw new ConflictException('Hall has showings'); throw e; } }
}
