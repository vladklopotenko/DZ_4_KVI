import { AuthModule } from './auth/auth.module';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FilmsModule } from './films/films.module';
import { HallsModule } from './halls/halls.module';
import { ShowingsModule } from './showings/showings.module';
import { Environment, validateEnv } from './config/env';
import { databaseOptions } from './config/database';
@Module({imports:[ConfigModule.forRoot({isGlobal:true,validate:validateEnv}),TypeOrmModule.forRootAsync({inject:[ConfigService],useFactory:(c:ConfigService<Environment,true>)=>databaseOptions({DB_HOST:c.get('DB_HOST'),DB_PORT:c.get('DB_PORT'),DB_USER:c.get('DB_USER'),DB_PASSWORD:c.get('DB_PASSWORD'),DB_NAME:c.get('DB_NAME')})}),AuthModule,FilmsModule,HallsModule,ShowingsModule]})
export class AppModule {}
