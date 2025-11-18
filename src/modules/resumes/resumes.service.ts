import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { instanceToPlain } from 'class-transformer';
import { CreateResumeDto } from 'src/dto/request/resumes/resume.create.dto';
import { UpdateResumeDto } from 'src/dto/request/resumes/resume.update.dto';
import { Resume } from 'src/entities/resume.entity';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';

@Injectable()
export class ResumesService {
  constructor(
    @InjectRepository(Resume)
    private resumesRepository: Repository<Resume>,
    private usersService: UsersService,
  ) {}

  async createResume(userId: string, dto: CreateResumeDto): Promise<Resume> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const resume = this.resumesRepository.create({
      name: dto.name,
      content: dto.content,
      user,
    });
    const saved = await this.resumesRepository.save(resume);

    const result = await this.findById(saved.id);
    if (!result) throw new NotFoundException('Resume not found after creation');

    return instanceToPlain(result) as Resume;
  }

  async findById(id: string): Promise<Resume | null> {
    const resume = await this.resumesRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    return resume ? (instanceToPlain(resume) as Resume) : null;
  }

  async updateResume(
    userId: string,
    resumeId: string,
    dto: UpdateResumeDto,
  ): Promise<Resume> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const resume = await this.findById(resumeId);
    if (!resume) throw new NotFoundException('Resume not found');

    if (resume.user.id !== userId)
      throw new ForbiddenException('You cannot edit this resume');

    if (dto.name) resume.name = dto.name;
    if (dto.content) resume.content = dto.content;

    const updated = await this.resumesRepository.save(resume);
    return instanceToPlain(updated) as Resume;
  }

  async deleteResume(userId: string, resumeId: string): Promise<void> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const resume = await this.findById(resumeId);
    if (!resume) throw new NotFoundException('Resume not found');

    if (resume.user.id !== userId)
      throw new ForbiddenException('You cannot delete this resume');

    await this.resumesRepository.remove(resume);
  }

  async getAllResumes(userId: string): Promise<Resume[]> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const resumes = await this.resumesRepository.find({
      where: { user: { id: userId } },
      relations: ['user'],
    });

    return resumes.map((r) => instanceToPlain(r) as Resume);
  }

  async getOneResume(resumeId: string): Promise<Resume> {
    const resume = await this.findById(resumeId);
    if (!resume) throw new NotFoundException('Resume not found');

    return instanceToPlain(resume) as Resume;
  }
}
