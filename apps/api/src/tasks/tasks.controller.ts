import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { CurrentUser, CurrentUserData } from '../auth/auth.decorators';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { ListTasksQuery } from './dto/list-tasks.query';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';
import { TasksService } from './tasks.service';

@ApiTags('Tasks')
@ApiCookieAuth()
@Controller('tasks')
export class TasksController {
  constructor(private readonly tasks: TasksService) {}

  @Get()
  @ApiOperation({ summary: 'List tasks with search, filters, sorting and pagination' })
  list(@Query() query: ListTasksQuery, @CurrentUser() user: CurrentUserData) {
    return this.tasks.list(query, user);
  }

  @Post()
  @ApiOperation({ summary: 'Create a task' })
  create(@Body() dto: CreateTaskDto, @CurrentUser() user: CurrentUserData) {
    return this.tasks.create(dto, user);
  }

  @Get(':id')
  @ApiParam({ name: 'id', type: Number })
  @ApiOperation({ summary: 'Get one task' })
  get(@Param('id', ParseIdPipe) id: number, @CurrentUser() user: CurrentUserData) {
    return this.tasks.get(id, user);
  }

  @Patch(':id')
  @ApiParam({ name: 'id', type: Number })
  @ApiOperation({ summary: 'Update a task (members: own or assigned)' })
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateTaskDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.tasks.update(id, dto, user);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiParam({ name: 'id', type: Number })
  @ApiOperation({ summary: 'Delete a task and its comments (members: own)' })
  remove(@Param('id', ParseIdPipe) id: number, @CurrentUser() user: CurrentUserData) {
    return this.tasks.remove(id, user);
  }
}
