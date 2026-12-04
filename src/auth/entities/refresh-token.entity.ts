import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Exclude } from 'class-transformer';
import { User } from './user.entity';
@Entity('refresh_tokens')
export class RefreshToken {
 @PrimaryGeneratedColumn('uuid') id: string;
 @Column({name:'user_id',type:'uuid'}) userId: string;
 @Exclude() @Column({name:'token_hash',type:'varchar',unique:true,select:false}) tokenHash: string;
 @Column({name:'expires_at',type:'timestamptz'}) expiresAt: Date;
 @CreateDateColumn({name:'created_at',type:'timestamptz'}) createdAt: Date;
 @ManyToOne(()=>User,u=>u.refreshTokens,{nullable:false,onDelete:'CASCADE'}) @JoinColumn({name:'user_id'}) user: User;
}
