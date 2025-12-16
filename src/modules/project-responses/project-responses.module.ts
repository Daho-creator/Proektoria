import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ProjectResponse } from 'src/entities/project-response.entity';
import { Project } from 'src/entities/project.entity';
import { UsersModule } from '../users/users.module';
import { AuthModule } from '../auth/auth.module';
import { ProjectResponsesService } from './project-responses.service';
import { ProjectResponsesController } from './project-responses.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([ProjectResponse, Project]),
    UsersModule,
    AuthModule,
  ],
  providers: [ProjectResponsesService],
  controllers: [ProjectResponsesController],
})
export class ProjectResponsesModule {}
