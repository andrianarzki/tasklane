import { ApiPropertyOptional } from '@nestjs/swagger';
import { TaskPriority, TaskStatus } from '@prisma/client';
import { IsEnum, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { PaginationQuery } from '../../common/pagination';
import { ToList, Trim } from '../../common/validation';

export const TASK_SORT_FIELDS = [
  'title',
  'status',
  'priority',
  'assignee',
  'dueDate',
  'comments',
  'createdAt',
  'updatedAt',
] as const;
export type TaskSortField = (typeof TASK_SORT_FIELDS)[number];

export class ListTasksQuery extends PaginationQuery {
  @ApiPropertyOptional({ description: 'Matches the title and the description' })
  @Trim()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;

  @ApiPropertyOptional({
    description: 'One or more, separated by commas',
    example: 'todo,in_review',
  })
  @ToList()
  @IsOptional()
  @IsEnum(TaskStatus, { each: true })
  status?: TaskStatus[];

  @ApiPropertyOptional({
    description: 'One or more, separated by commas',
    example: 'high,urgent',
  })
  @ToList()
  @IsOptional()
  @IsEnum(TaskPriority, { each: true })
  priority?: TaskPriority[];

  @ApiPropertyOptional({ description: 'A user id, or "unassigned"' })
  @IsOptional()
  @Matches(/^(unassigned|[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})$/i, {
    message: 'Use a user id or "unassigned".',
  })
  assigneeId?: string;

  @ApiPropertyOptional({ enum: TASK_SORT_FIELDS })
  @IsIn(TASK_SORT_FIELDS)
  sortBy: TaskSortField = 'dueDate';

  @ApiPropertyOptional({ enum: ['asc', 'desc'] })
  @IsIn(['asc', 'desc'])
  sortOrder: 'asc' | 'desc' = 'asc';
}
