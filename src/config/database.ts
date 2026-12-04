import { User } from '../auth/entities/user.entity';
import { RefreshToken } from '../auth/entities/refresh-token.entity';
import { Authentication1760000001000 } from '../migrations/1760000001000-Authentication';
import { DataSourceOptions } from 'typeorm';
import { Film } from '../films/entities/film.entity';
import { Hall } from '../halls/entities/hall.entity';
import { Showing } from '../showings/entities/showing.entity';
import { Booking } from '../showings/entities/booking.entity';
import { BookingSeat } from '../showings/entities/booking-seat.entity';
import { InitialSchema1760000000000 } from '../migrations/1760000000000-InitialSchema';
import { Environment } from './env';
export function databaseOptions(env: Pick<Environment,'DB_HOST'|'DB_PORT'|'DB_USER'|'DB_PASSWORD'|'DB_NAME'>): DataSourceOptions {
 return {type:'postgres',host:env.DB_HOST,port:env.DB_PORT,username:env.DB_USER,password:env.DB_PASSWORD,database:env.DB_NAME,uuidExtension:'pgcrypto',installExtensions:false,synchronize:false,migrationsRun:false,entities:[Film,Hall,Showing,Booking,BookingSeat,User,RefreshToken],migrations:[InitialSchema1760000000000,Authentication1760000001000]};
}
