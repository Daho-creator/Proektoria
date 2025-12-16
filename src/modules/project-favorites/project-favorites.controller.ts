import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from 'src/common/decorators/user.decorator';
import { ProjectFavoritesService } from './project-favorites.service';
import { ProjectFavorite } from 'src/entities/project-favorite.entity';

@Controller('project-favorites')
export class ProjectFavoritesController {
  constructor(
    private readonly projectFavoritesService: ProjectFavoritesService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post(':projectId')
  async addToFavorites(
    @User('sub') userId: string,
    @Param('projectId') projectId: string,
  ): Promise<ProjectFavorite> {
    return this.projectFavoritesService.addToFavorites(userId, projectId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':projectId')
  async removeFromFavorites(
    @User('sub') userId: string,
    @Param('projectId') projectId: string,
  ): Promise<void> {
    return this.projectFavoritesService.removeFromFavorites(userId, projectId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMyFavorites(
    @User('sub') userId: string,
  ): Promise<ProjectFavorite[]> {
    return this.projectFavoritesService.getUserFavorites(userId);
  }
}
