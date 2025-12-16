import 'dotenv/config';
import { Project } from 'src/entities/project.entity';
import { ProjectFavorite } from 'src/entities/project-favorite.entity';
import { ProjectResponse } from 'src/entities/project-response.entity';
import { Resume } from 'src/entities/resume.entity';
import { User } from 'src/entities/user.entity';
import { DataSource } from 'typeorm';

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  entities: [User, Resume, Project, ProjectFavorite, ProjectResponse],
  migrations: [__dirname + '/src/migrations/*{.ts,.js}'],
  synchronize: false,
  logging: true,
});

export default AppDataSource;
