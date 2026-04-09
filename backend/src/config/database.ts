import { DataSource } from 'typeorm';
import dotenv from 'dotenv';

dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DATABASE_HOST || 'localhost',
  port: parseInt(process.env.DATABASE_PORT || '5432'),
  username: process.env.DATABASE_USER || 'user',
  password: process.env.DATABASE_PASSWORD || 'password',
  database: process.env.DATABASE_NAME || 'scrapped_io',
  synchronize: process.env.APP_ENV !== 'production',
  logging: process.env.APP_ENV === 'development',
  entities: ['src/models/*.ts'],
  migrations: ['src/migrations/*.ts'],
  subscribers: [],
});