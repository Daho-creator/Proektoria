import { Exclude } from 'class-transformer';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Resume } from './resume.entity';
import { Project } from './project.entity';
import { ProjectFavorite } from './project-favorite.entity';
import { ProjectResponse } from './project-response.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Exclude()
  @Column()
  password: string;

  @Column({ default: 'user' })
  role: string;

  @Exclude()
  @Column({ type: 'text', nullable: true })
  refreshToken?: string | null;

  @OneToMany(() => Resume, (resume) => resume.user)
  resumes: Resume[];

  @OneToMany(() => Project, (project) => project.user)
  projects: Project[];

  @OneToMany(() => ProjectFavorite, (favorite) => favorite.user)
  projectFavorites: ProjectFavorite[];

  @OneToMany(() => ProjectResponse, (response) => response.user)
  projectResponses: ProjectResponse[];
}
