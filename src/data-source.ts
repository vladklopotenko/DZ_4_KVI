import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { validateEnv } from './config/env';
import { databaseOptions } from './config/database';
export default new DataSource(databaseOptions(validateEnv(process.env)));
