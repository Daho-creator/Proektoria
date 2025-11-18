import { IsOptional, IsString } from 'class-validator';

export class UpdateResumeDto {
  @IsOptional()
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  content: string;
}
