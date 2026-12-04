import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { Film } from '../../films/entities/film.entity';
import { Hall } from '../../halls/entities/hall.entity';
import { Booking } from './booking.entity';
import { BookingSeat } from './booking-seat.entity';
@Entity('showings')
export class Showing {
 @PrimaryGeneratedColumn('uuid') id: string;
 @Column({name:'film_id',type:'uuid'}) filmId: string;
 @Column({name:'hall_id',type:'uuid'}) hallId: string;
 @Column({name:'starts_at',type:'timestamptz'}) startsAt: Date;
 @Column({type:'integer'}) price: number;
 @ManyToOne(()=>Film,f=>f.showings,{nullable:false,onDelete:'RESTRICT'}) @JoinColumn({name:'film_id'}) film: Film;
 @ManyToOne(()=>Hall,h=>h.showings,{nullable:false,onDelete:'RESTRICT'}) @JoinColumn({name:'hall_id'}) hall: Hall;
 @OneToMany(()=>Booking,b=>b.showing) bookings: Booking[];
 @OneToMany(()=>BookingSeat,s=>s.showing) bookingSeats: BookingSeat[];
}
