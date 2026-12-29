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
import { PaginationQuery } from '../common/pagination';
import { ParseIdPipe } from '../common/parse-id.pipe';
import { CommentsService } from './comments.service';
import { CommentDto } from './dto/comment.dto';

@ApiTags('Comments')
@ApiCookieAuth()
@Controller()
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get('tasks/:taskId/comments')
  @ApiParam({ name: 'taskId', type: Number })
  @ApiOperation({ summary: 'List comments on a task, oldest first' })
  list(
    @Param('taskId', ParseIdPipe) taskId: number,
    @Query() query: PaginationQuery,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.comments.list(taskId, query, user);
  }

  @Post('tasks/:taskId/comments')
  @ApiParam({ name: 'taskId', type: Number })
  @ApiOperation({ summary: 'Comment on a task' })
  create(
    @Param('taskId', ParseIdPipe) taskId: number,
    @Body() dto: CommentDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.comments.create(taskId, dto.body, user);
  }

  @Patch('comments/:id')
  @ApiParam({ name: 'id', type: Number })
  @ApiOperation({ summary: 'Edit your own comment' })
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: CommentDto,
    @CurrentUser() user: CurrentUserData,
  ) {
    return this.comments.update(id, dto.body, user);
  }

  @Delete('comments/:id')
  @HttpCode(204)
  @ApiParam({ name: 'id', type: Number })
  @ApiOperation({ summary: 'Delete your own comment' })
  remove(@Param('id', ParseIdPipe) id: number, @CurrentUser() user: CurrentUserData) {
    return this.comments.remove(id, user);
  }
}
