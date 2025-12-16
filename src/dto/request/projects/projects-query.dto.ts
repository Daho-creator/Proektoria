import { IsOptional, IsString, IsUUID, IsDateString } from 'class-validator';
//import { Type } from 'class-transformer';
import { PaginationDto } from 'src/dto/request/pagination/pagination.dto';

export class ProjectsQueryDto extends PaginationDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsUUID()
  authorId?: string;

  @IsOptional()
  @IsDateString()
  createdAtFrom?: string;

  @IsOptional()
  @IsDateString()
  createdAtTo?: string;
}
