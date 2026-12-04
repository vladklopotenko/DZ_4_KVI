import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Showing } from '../../showings/entities/showing.entity';
@Entity('halls')
export class Hall {
 @PrimaryGeneratedColumn('uuid') id: string;
 @Column({type:'varchar',unique:true}) name: string;
 @Column({type:'integer'}) rows: number;
 @Column({name:'seats_per_row',type:'integer'}) seatsPerRow: number;
 @OneToMany(()=>Showing,s=>s.hall) showings: Showing[];
}
