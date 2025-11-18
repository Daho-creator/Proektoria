import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { User } from 'src/common/decorators/user.decorator';
import { CreateResumeDto } from 'src/dto/request/resumes/resume.create.dto';
import { UpdateResumeDto } from 'src/dto/request/resumes/resume.update.dto';
import { Resume } from 'src/entities/resume.entity';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ResumesService } from './resumes.service';

@Controller('resumes')
export class ResumesController {
  constructor(private readonly resumesService: ResumesService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  async createResume(
    @User('sub') userId: string,
    @Body() dto: CreateResumeDto,
  ): Promise<Resume> {
    return this.resumesService.createResume(userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  async updateResume(
    @User('sub') userId: string,
    @Param('id') resumeId: string,
    @Body() dto: UpdateResumeDto,
  ): Promise<Resume> {
    return this.resumesService.updateResume(userId, resumeId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  async deleteResume(
    @User('sub') userId: string,
    @Param('id') resumeId: string,
  ): Promise<void> {
    return this.resumesService.deleteResume(userId, resumeId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('user/:userId')
  async getAllResumesByUser(
    @Param('userId') userId: string,
  ): Promise<Resume[]> {
    return this.resumesService.getAllResumes(userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getOneResume(@Param('id') resumeId: string): Promise<Resume> {
    return this.resumesService.getOneResume(resumeId);
  }
}
