import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Booking } from './booking.entity';
import { Showing } from './showing.entity';
@Entity('booking_seats')
@Index('uq_booking_seat_showing_row_seat',['showingId','row','seat'],{unique:true})
export class BookingSeat {
 @PrimaryGeneratedColumn('uuid') id: string;
 @Column({name:'booking_id',type:'uuid'}) bookingId: string;
 @Column({name:'showing_id',type:'uuid'}) showingId: string;
 @Column({type:'integer'}) row: number;
 @Column({type:'integer'}) seat: number;
 @ManyToOne(()=>Booking,b=>b.seats,{nullable:false,onDelete:'CASCADE'}) @JoinColumn({name:'booking_id'}) booking: Booking;
 @ManyToOne(()=>Showing,s=>s.bookingSeats,{nullable:false,onDelete:'RESTRICT'}) @JoinColumn({name:'showing_id'}) showing: Showing;
}
