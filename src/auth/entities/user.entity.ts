import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany, Check } from 'typeorm';
import { Exclude } from 'class-transformer';
import { RefreshToken } from './refresh-token.entity';
import { Booking } from '../../showings/entities/booking.entity';
export type Role = 'user' | 'admin';
@Entity('users') @Check(`role IN ('user','admin')`)
export class User {
 @PrimaryGeneratedColumn('uuid') id: string;
 @Column({type:'varchar',unique:true}) email: string;
 @Exclude() @Column({name:'password_hash',type:'varchar',select:false}) passwordHash: string;
 @Column({type:'varchar',default:'user'}) role: Role;
 @CreateDateColumn({name:'created_at',type:'timestamptz'}) createdAt: Date;
 @OneToMany(()=>RefreshToken,t=>t.user) refreshTokens: RefreshToken[];
 @OneToMany(()=>Booking,b=>b.user) bookings: Booking[];
}
