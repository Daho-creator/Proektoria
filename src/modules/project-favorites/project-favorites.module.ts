import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectFavorite } from 'src/entities/project-favorite.entity';
import { Project } from 'src/entities/project.entity';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';
import { ProjectFavoritesService } from './project-favorites.service';
import { ProjectFavoritesController } from './project-favorites.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProjectFavorite, Project]),
    UsersModule,
    AuthModule,
  ],
  providers: [ProjectFavoritesService],
  controllers: [ProjectFavoritesController],
})
export class ProjectFavoritesModule {}
