import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProjectResponse } from 'src/entities/project-response.entity';
import { Project } from 'src/entities/project.entity';
import { UsersService } from '../users/users.service';
import { CreateProjectResponseDto } from 'src/dto/request/projects/project-response.create.dto';

@Injectable()
export class ProjectResponsesService {
  constructor(
    @InjectRepository(ProjectResponse)
    private responsesRepository: Repository<ProjectResponse>,
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>,
    private usersService: UsersService,
  ) {}

  async respondToProject(
    userId: string,
    projectId: string,
    dto: CreateProjectResponseDto,
  ): Promise<ProjectResponse> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
    });
    if (!project) throw new NotFoundException('Project not found');

    const response = this.responsesRepository.create({
      user,
      project,
      message: dto.message,
    });

    return this.responsesRepository.save(response);
  }

  async getProjectResponses(projectId: string): Promise<ProjectResponse[]> {
    const project = await this.projectsRepository.findOne({
      where: { id: projectId },
    });
    if (!project) throw new NotFoundException('Project not found');

    return this.responsesRepository.find({
      where: { project: { id: projectId } },
      relations: ['user', 'project'],
      order: { createdAt: 'DESC' },
    });
  }

  async getMyResponses(userId: string): Promise<ProjectResponse[]> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    return this.responsesRepository.find({
      where: { user: { id: userId } },
      relations: ['project', 'project.user'],
      order: { createdAt: 'DESC' },
    });
  }
}
