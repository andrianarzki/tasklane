import { TaskPriority, TaskStatus } from '@prisma/client';
import {
  IsEnum,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiPropertyOptional, ApiProperty } from '@nestjs/swagger';
import { IsUndefinable, Trim } from '../../common/validation';

class TaskFields {
  @ApiPropertyOptional({ maxLength: 5000 })
  @Trim()
  @IsUndefinable()
  @IsString()
  @MaxLength(5000, { message: 'Use at most 5,000 characters.' })
  description?: string;

  @ApiPropertyOptional({ enum: TaskStatus })
  @IsUndefinable()
  @IsEnum(TaskStatus)
  status?: TaskStatus;

  @ApiPropertyOptional({ enum: TaskPriority })
  @IsUndefinable()
  @IsEnum(TaskPriority)
  priority?: TaskPriority;

  @ApiPropertyOptional({ type: String, format: 'uuid', nullable: true })
  @IsOptional()
  @IsUUID()
  assigneeId?: string | null;

  @ApiPropertyOptional({ type: String, example: '2027-01-04', nullable: true })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'Use the format YYYY-MM-DD.' })
  @IsISO8601({ strict: true }, { message: 'Enter a real date.' })
  dueDate?: string | null;
}

export class CreateTaskDto extends TaskFields {
  @ApiProperty({ maxLength: 200 })
  @Trim()
  @IsString()
  @MinLength(1, { message: 'Enter a title for this task.' })
  @MaxLength(200, { message: 'Use at most 200 characters.' })
  title: string;
}

export class UpdateTaskDto extends TaskFields {
  @ApiPropertyOptional({ maxLength: 200 })
  @Trim()
  @IsUndefinable()
  @IsString()
  @MinLength(1, { message: 'Enter a title for this task.' })
  @MaxLength(200, { message: 'Use at most 200 characters.' })
  title?: string;
}
