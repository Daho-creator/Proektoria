import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  Query,
} from '@nestjs/common';
import { User } from 'src/common/decorators/user.decorator';
import { CreateProjectDto } from 'src/dto/request/projects/project.create.dto';
import { UpdateProjectDto } from 'src/dto/request/projects/project.update.dto';
import { Project } from 'src/entities/project.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ProjectsService } from './projects.service';
import { PaginationDto } from 'src/dto/request/pagination/pagination.dto';
import { PaginationResponseDto } from 'src/dto/response/pagination/pagination-response.dto';
import { ProjectsQueryDto } from 'src/dto/request/projects/projects-query.dto';

@Controller('projects')
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createProject(
    @User('sub') userId: string,
    @Body() dto: CreateProjectDto,
  ): Promise<Project> {
    return this.projectsService.createProject(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateProject(
    @User('sub') userId: string,
    @Param('id') projectId: string,
    @Body() dto: UpdateProjectDto,
  ): Promise<Project> {
    return this.projectsService.updateProject(userId, projectId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteProject(
    @User('sub') userId: string,
    @Param('id') projectId: string,
  ): Promise<void> {
    return this.projectsService.deleteProject(userId, projectId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('user/:userId')
  async getAllProjectsByUser(
    @Param('userId') userId: string,
    @Query() paginationDto: PaginationDto,
  ): Promise<PaginationResponseDto<Project>> {
    return this.projectsService.getAllUserProjects(
      userId,
      paginationDto.page,
      paginationDto.limit,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOneProject(@Param('id') projectId: string): Promise<Project> {
    return this.projectsService.getOneProject(projectId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  async getAllProjects(
    @Query() query: ProjectsQueryDto,
  ): Promise<PaginationResponseDto<Project>> {
    return this.projectsService.getAllProjects(query);
  }
}
