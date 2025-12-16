import { IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class UpdateProjectDto {
  @IsOptional()
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsOptional()
  @IsNotEmpty()
  @IsString()
  content: string;
}
