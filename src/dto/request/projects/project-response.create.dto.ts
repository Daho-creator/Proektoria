import { IsOptional, IsString } from 'class-validator';

export class CreateProjectResponseDto {
  @IsOptional()
  @IsString()
  message?: string;
}
