import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { User } from 'src/common/decorators/user.decorator';
import { ProjectResponsesService } from './project-responses.service';
import { ProjectResponse } from 'src/entities/project-response.entity';
import { CreateProjectResponseDto } from 'src/dto/request/projects/project-response.create.dto';

@Controller('project-responses')
export class ProjectResponsesController {
  constructor(
    private readonly projectResponsesService: ProjectResponsesService,
  ) {}

  @UseGuards(JwtAuthGuard)
  @Post(':projectId')
  async respondToProject(
    @User('sub') userId: string,
    @Param('projectId') projectId: string,
    @Body() dto: CreateProjectResponseDto,
  ): Promise<ProjectResponse> {
    return this.projectResponsesService.respondToProject(
      userId,
      projectId,
      dto,
    );
  }

  @UseGuards(JwtAuthGuard)
  @Get('project/:projectId')
  async getProjectResponses(
    @Param('projectId') projectId: string,
  ): Promise<ProjectResponse[]> {
    return this.projectResponsesService.getProjectResponses(projectId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  async getMyResponses(
    @User('sub') userId: string,
  ): Promise<ProjectResponse[]> {
    return this.projectResponsesService.getMyResponses(userId);
  }
}
