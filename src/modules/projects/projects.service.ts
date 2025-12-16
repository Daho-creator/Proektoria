import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { instanceToPlain } from 'class-transformer';
import { Repository } from 'typeorm';
import { UsersService } from '../users/users.service';
import { Project } from 'src/entities/project.entity';
import { CreateProjectDto } from 'src/dto/request/projects/project.create.dto';
import { UpdateProjectDto } from 'src/dto/request/projects/project.update.dto';
import { PaginationResponseDto } from 'src/dto/response/pagination/pagination-response.dto';
import { ProjectsQueryDto } from 'src/dto/request/projects/projects-query.dto';

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private projectsRepository: Repository<Project>,
    private usersService: UsersService,
  ) {}

  private toPlainProject(project: Project): Project {
    const plain = instanceToPlain(project);
    return plain as unknown as Project;
  }

  async createProject(userId: string, dto: CreateProjectDto): Promise<Project> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const project = this.projectsRepository.create({
      name: dto.name,
      content: dto.content,
      user,
    });
    const saved = await this.projectsRepository.save(project);

    const result = await this.findById(saved.id);
    if (!result)
      throw new NotFoundException('Project not found after creation');

    return this.toPlainProject(result);
  }

  async findById(id: string): Promise<Project | null> {
    const project = await this.projectsRepository.findOne({
      where: { id },
      relations: ['user'],
    });
    return project ? this.toPlainProject(project) : null;
  }

  async updateProject(
    userId: string,
    projectId: string,
    dto: UpdateProjectDto,
  ): Promise<Project> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const project = await this.findById(projectId);
    if (!project) throw new NotFoundException('project not found');

    if (project.user.id !== userId)
      throw new ForbiddenException('You cannot edit this project');

    if (dto.name) project.name = dto.name;
    if (dto.content) project.content = dto.content;

    const updated = await this.projectsRepository.save(project);
    return this.toPlainProject(updated);
  }

  async deleteProject(userId: string, projectId: string): Promise<void> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const project = await this.findById(projectId);
    if (!project) throw new NotFoundException('Project not found');

    if (project.user.id !== userId)
      throw new ForbiddenException('You cannot delete this project');

    await this.projectsRepository.remove(project);
  }

  async getAllUserProjects(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<PaginationResponseDto<Project>> {
    const user = await this.usersService.findById(userId);
    if (!user) throw new NotFoundException('User not found');

    const skip = (page - 1) * limit;

    const [projects, total] = await this.projectsRepository.findAndCount({
      where: { user: { id: userId } },
      relations: ['user'],
      skip,
      take: limit,
      order: { createdAt: 'DESC' },
    });

    const plainProjects = projects.map((r) => this.toPlainProject(r));
    return PaginationResponseDto.create<Project>(
      plainProjects,
      total,
      page,
      limit,
    );
  }

  async getOneProject(projectId: string): Promise<Project> {
    const project = await this.findById(projectId);
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async getAllProjects(
    query: ProjectsQueryDto,
  ): Promise<PaginationResponseDto<Project>> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const skip = (page - 1) * limit;

    // Проверяем, есть ли какие-либо фильтры
    const hasFilters =
      query.search ||
      query.authorId ||
      query.createdAtFrom ||
      query.createdAtTo;

    // Если нет фильтров, используем простой findAndCount
    if (!hasFilters) {
      const [projects, total] = await this.projectsRepository.findAndCount({
        relations: ['user'],
        skip,
        take: limit,
        order: { createdAt: 'DESC' },
      });

      const plainProjects = projects.map((r) => this.toPlainProject(r));
      return PaginationResponseDto.create<Project>(
        plainProjects,
        total,
        page,
        limit,
      );
    }

    // Если есть фильтры, используем QueryBuilder
    const queryBuilder = this.projectsRepository
      .createQueryBuilder('project')
      .leftJoinAndSelect('project.user', 'user');

    // Фильтр по поиску (поиск по названию или содержимому)
    if (query.search && query.search.trim().length > 0) {
      const search = `%${query.search.trim()}%`;
      queryBuilder.where(
        '(project.name ILIKE :search OR project.content ILIKE :search)',
        { search },
      );
    }

    // Фильтр по автору
    if (query.authorId) {
      if (query.search) {
        queryBuilder.andWhere('user.id = :authorId', {
          authorId: query.authorId,
        });
      } else {
        queryBuilder.where('user.id = :authorId', {
          authorId: query.authorId,
        });
      }
    }

    // Фильтр по дате создания (от)
    if (query.createdAtFrom) {
      const condition = 'project.createdAt >= :fromDate';
      if (query.search || query.authorId) {
        queryBuilder.andWhere(condition, {
          fromDate: query.createdAtFrom,
        });
      } else {
        queryBuilder.where(condition, {
          fromDate: query.createdAtFrom,
        });
      }
    }

    // Фильтр по дате создания (до)
    if (query.createdAtTo) {
      const condition = 'project.createdAt <= :toDate';
      if (query.search || query.authorId || query.createdAtFrom) {
        queryBuilder.andWhere(condition, {
          toDate: query.createdAtTo,
        });
      } else {
        queryBuilder.where(condition, {
          toDate: query.createdAtTo,
        });
      }
    }

    queryBuilder.skip(skip).take(limit).orderBy('project.createdAt', 'DESC');

    const [projects, total] = await queryBuilder.getManyAndCount();

    const plainProjects = projects.map((r) => this.toPlainProject(r));
    return PaginationResponseDto.create<Project>(
      plainProjects,
      total,
      page,
      limit,
    );
  }
}
