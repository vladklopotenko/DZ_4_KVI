import { Principal } from '../auth/access';
import { Injectable, BadRequestException, NotFoundException, ConflictException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { FilmsService } from '../films/films.service';
import { HallsService } from '../halls/halls.service';
import { Showing } from './entities/showing.entity';
import { Booking } from './entities/booking.entity';
import { BookingSeat } from './entities/booking-seat.entity';
import { CreateShowingDto, ShowingQueryDto } from './dto/showing.dto';
import { CreateBookingDto } from './dto/booking.dto';
import { pgCode, validId } from '../common/db-errors';
@Injectable()
export class ShowingsService {
 constructor(@InjectRepository(Showing) private readonly repo:Repository<Showing>, @InjectRepository(Booking) private readonly bookings:Repository<Booking>, @InjectRepository(BookingSeat) private readonly bookingSeats:Repository<BookingSeat>, private readonly db:DataSource, private readonly films:FilmsService, private readonly halls:HallsService) {}
 async create(dto:CreateShowingDto) {
  if(!await this.films.exists(dto.filmId)) throw new BadRequestException('filmId: film not found');
  if(!await this.halls.exists(dto.hallId)) throw new BadRequestException('hallId: hall not found');
  const startsAt=new Date(dto.startsAt); if(!Number.isFinite(+startsAt)||+startsAt<Date.now()) throw new BadRequestException('startsAt must be a valid future date');
  try { return await this.repo.save(this.repo.create({...dto,startsAt})); } catch(e) { if(pgCode(e)==='23503') throw new BadRequestException('filmId or hallId no longer exists'); throw e; }
 }
 private async findOne(id:string) { const s=validId(id)?await this.repo.findOne({where:{id},relations:{film:true,hall:true}}):null; if(!s) throw new NotFoundException('Showing not found'); return s; }
 private view(s:Showing) { return {id:s.id,startsAt:s.startsAt,price:s.price,filmTitle:s.film.title,hallName:s.hall.name}; }
 async findAll(q:ShowingQueryDto) {
  const page=q.page??1,limit=q.limit??10;
  const qb=this.repo.createQueryBuilder('s').innerJoinAndSelect('s.film','f').innerJoinAndSelect('s.hall','h');
  if(q.filmId!==undefined) { if(!validId(q.filmId)) qb.andWhere('1=0'); else qb.andWhere('s.filmId = :filmId',{filmId:q.filmId}); }
  if(q.date!==undefined) { const start=new Date(q.date+'T00:00:00Z'); const end=new Date(+start+86400000); qb.andWhere('s.startsAt >= :start AND s.startsAt < :end',{start,end}); }
  const [items,total]=await qb.orderBy('s.startsAt','ASC').addOrderBy('s.id','ASC').skip((page-1)*limit).take(limit).getManyAndCount();
  return {items:items.map(s=>this.view(s)),total,page,limit};
 }
 async details(id:string) { return this.view(await this.findOne(id)); }
 async seats(id:string) { const s=await this.findOne(id); const taken=await this.bookingSeats.findBy({showingId:id}); const occupied=new Set(taken.map(x=>`${x.row}:${x.seat}`)); return this.halls.generateSeats(s.hall).map(x=>({...x,isBooked:occupied.has(`${x.row}:${x.seat}`)})); }
 private bookingView(b:Booking) { return {id:b.id,showingId:b.showingId,userId:b.userId,totalPrice:b.totalPrice,seats:b.seats.map(s=>({row:s.row,seat:s.seat}))}; }
 async createBooking(id:string,dto:CreateBookingDto,userId:string) {
  try { return await this.db.transaction(async manager=>{
   const s=validId(id)?await manager.getRepository(Showing).findOne({where:{id},relations:{hall:true}}):null;
   if(!s) throw new NotFoundException('Showing not found');
   for(const seat of dto.seats) if(seat.row>s.hall.rows||seat.seat>s.hall.seatsPerRow) throw new BadRequestException(`Seat ${seat.row}:${seat.seat} is outside hall`);
   const totalPrice=s.price*dto.seats.length;
   if(totalPrice>2147483647) throw new BadRequestException('totalPrice exceeds supported range');
   const repo=manager.getRepository(Booking); const b=await repo.save(repo.create({showingId:id,totalPrice,userId}));
   // Consistent insertion order avoids deadlocks between overlapping bookings.
   const seats=[...dto.seats].sort((a,b)=>a.row-b.row||a.seat-b.seat);
   await manager.getRepository(BookingSeat).insert(seats.map(seat=>({bookingId:b.id,showingId:id,row:seat.row,seat:seat.seat})));
   return {id:b.id,showingId:id,userId,totalPrice,seats:dto.seats.map(s=>({row:s.row,seat:s.seat}))};
  }); } catch(e) { if(pgCode(e)==='23505') throw new ConflictException('At least one seat is already booked'); throw e; }
 }
 async allBookings() { return (await this.bookings.find({relations:{seats:true}})).map(b=>this.bookingView(b)); }
 async showingBookings(id:string) { await this.findOne(id); return (await this.bookings.find({where:{showingId:id},relations:{seats:true}})).map(b=>this.bookingView(b)); }
 async myBookings(userId:string) {
  const items=await this.bookings.find({where:{userId},relations:{seats:true,showing:{film:true,hall:true}},order:{createdAt:'DESC'}});
  return items.map(b=>({...this.bookingView(b),showing:this.view(b.showing)}));
 }
 async cancelBooking(id:string,user:Principal) {
  if(!validId(id)) throw new NotFoundException('Booking not found');
  const b=await this.bookings.findOneBy({id});
  if(!b) throw new NotFoundException('Booking not found');
  if(user.role!=='admin'&&b.userId!==user.id) throw new ForbiddenException('Booking belongs to another user');
  const r=await this.bookings.delete(user.role==='admin'?{id}:{id,userId:user.id});
  if(!r.affected) throw new NotFoundException('Booking not found');
 }
}
