import {
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { User } from './user.entity';
import { Project } from './project.entity';
import { Type } from 'class-transformer';

@Entity()
export class ProjectFavorite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => User, (user) => user.projectFavorites, {
    onDelete: 'CASCADE',
  })
  @Type(() => User)
  user: User;

  @ManyToOne(() => Project, {
    onDelete: 'CASCADE',
  })
  @Type(() => Project)
  project: Project;

  @CreateDateColumn()
  createdAt: Date;
}
