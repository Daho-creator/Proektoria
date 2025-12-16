import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectFavorite } from 'src/entities/project-favorite.entity';
import { Project } from 'src/entities/project.entity';
import { UsersService } from '../users/users.service';

@Injectable()
export class ProjectFavoritesService {
  constructor(
    @InjectRepository(ProjectFavorite)
    private favoritesRepository: Repository<ProjectFavorite>,
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>,
    private usersService: UsersService,
  ) {}

  async addToFavorites(
    userId: string,
    projectId: string,
  ): Promise<ProjectFavorite> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
    });
    if (!project) throw new NotFoundException('Project not found');

    let favorite = await this.favoritesRepository.findOne({
      where: { user: { id: userId }, project: { id: projectId } },
      relations: ['user', 'project'],
    });

    if (favorite) {
      return favorite;
    }

    favorite = this.favoritesRepository.create({
      user,
      project,
    });
    return this.favoritesRepository.save(favorite);
  }

  async removeFromFavorites(userId: string, projectId: string): Promise<void> {
    const favorite = await this.favoritesRepository.findOne({
      where: { user: { id: userId }, project: { id: projectId } },
    });
    if (!favorite) {
      return;
    }
    await this.favoritesRepository.remove(favorite);
  }

  async getUserFavorites(userId: string): Promise<ProjectFavorite[]> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    return this.favoritesRepository.find({
      where: { user: { id: userId } },
      relations: ['project', 'project.user'],
      order: { createdAt: 'DESC' },
    });
  }
}
