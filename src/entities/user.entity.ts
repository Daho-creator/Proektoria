import { Exclude } from 'class-transformer';
import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Resume } from './resume.entity';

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
}
