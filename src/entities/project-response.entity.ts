import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Project } from './project.entity';
import { Type } from 'class-transformer';

@Entity()
export class ProjectResponse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.projectResponses, {
    onDelete: 'CASCADE',
  })
  @Type(() => User)
  user: User;

  @ManyToOne(() => Project, {
    onDelete: 'CASCADE',
  })
  @Type(() => Project)
  project: Project;

  @Column({ type: 'text', nullable: true })
  message?: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
