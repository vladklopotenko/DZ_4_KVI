import * as bcrypt from 'bcrypt';
import { User } from './auth/entities/user.entity';
import { validateEnv } from './config/env';
import dataSource from './data-source';
import { Film } from './films/entities/film.entity';
import { Hall } from './halls/entities/hall.entity';
import { Showing } from './showings/entities/showing.entity';
import { Booking } from './showings/entities/booking.entity';
import { BookingSeat } from './showings/entities/booking-seat.entity';
async function seed() {
 await dataSource.initialize();
 try { await dataSource.transaction(async m=>{
  await m.query('SELECT pg_advisory_xact_lock(20261204)');
  // Stable IDs make the script repeatable without duplicate records.
  const id=(n:number)=>`00000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
  const films=m.getRepository(Film),halls=m.getRepository(Hall),showings=m.getRepository(Showing),bookings=m.getRepository(Booking);
  const env=validateEnv(process.env);
  if(Buffer.byteLength(env.ADMIN_PASSWORD,'utf8')>72) throw new Error('ADMIN_PASSWORD exceeds bcrypt byte limit');
  const users=m.getRepository(User);
  let admin=await users.findOneBy({email:env.ADMIN_EMAIL});
  if(admin && admin.role!=='admin') throw new Error('ADMIN_EMAIL already belongs to a non-admin user');
  if(!admin) admin=await users.save(users.create({email:env.ADMIN_EMAIL,passwordHash:await bcrypt.hash(env.ADMIN_PASSWORD,12),role:'admin'}));
  if(!await films.existsBy({id:id(101)})) {
  await films.insert([{id:id(101),title:'Interstellar',durationMinutes:169,releaseYear:2014},{id:id(102),title:'Inception',durationMinutes:148,releaseYear:2010}]);
  await halls.insert([{id:id(201),name:'Seed Hall A',rows:3,seatsPerRow:5},{id:id(202),name:'Seed Hall B',rows:5,seatsPerRow:8}]);
  const tomorrow=new Date(); tomorrow.setUTCHours(18,0,0,0); tomorrow.setUTCDate(tomorrow.getUTCDate()+1);
  await showings.insert([0,1,2,3].map(i=>({id:id(301+i),filmId:id(101+i%2),hallId:id(201+i%2),startsAt:new Date(+tomorrow+i*86400000),price:12500+i*1000})));
  }
  if(!await bookings.existsBy({id:id(401)})) {
  await bookings.insert({id:id(401),showingId:id(301),totalPrice:25000,userId:admin.id});
  await m.getRepository(BookingSeat).insert([1,2].map(seat=>({bookingId:id(401),showingId:id(301),row:1,seat})));
  }
  console.log('Seed applied');
 }); } finally { await dataSource.destroy(); }
}
seed().catch(e=>{console.error("Seed failed; check configuration and database state.");process.exitCode=1;});
