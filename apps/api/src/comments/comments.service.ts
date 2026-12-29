import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CurrentUserData } from '../auth/auth.decorators';
import { PaginationQuery, toPage } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';
import { canChangeComment } from '../tasks/task.policy';

const select = {
  id: true,
  taskId: true,
  authorId: true,
  body: true,
  createdAt: true,
  updatedAt: true,
  author: { select: { id: true, name: true, role: true } },
} satisfies Prisma.CommentSelect;

type CommentRow = Prisma.CommentGetPayload<{ select: typeof select }>;

function present({ authorId, ...comment }: CommentRow, actor: CurrentUserData) {
  return {
    ...comment,
    permissions: { canChange: canChangeComment(actor, { authorId }) },
  };
}

const isCode = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

@Injectable()
export class CommentsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(taskId: number, query: PaginationQuery, actor: CurrentUserData) {
    const task = await this.prisma.task.findUnique({
      where: { id: taskId },
      select: { id: true },
    });
    if (!task) throw new NotFoundException('This task no longer exists.');

    const [comments, total] = await this.prisma.$transaction([
      this.prisma.comment.findMany({
        where: { taskId },
        select,
        orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.comment.count({ where: { taskId } }),
    ]);
    return toPage(
      comments.map((comment) => present(comment, actor)),
      total,
      query,
    );
  }

  async create(taskId: number, body: string, actor: CurrentUserData) {
    try {
      const comment = await this.prisma.comment.create({
        data: { taskId, body, authorId: actor.id },
        select,
      });
      return present(comment, actor);
    } catch (error) {
      if (isCode(error, 'P2003'))
        throw new NotFoundException('This task no longer exists.');
      throw error;
    }
  }

  async update(id: number, body: string, actor: CurrentUserData) {
    await this.assertCanChange(id, actor);
    try {
      const comment = await this.prisma.comment.update({
        where: { id },
        data: { body },
        select,
      });
      return present(comment, actor);
    } catch (error) {
      if (isCode(error, 'P2025')) throw this.notFound();
      throw error;
    }
  }

  async remove(id: number, actor: CurrentUserData): Promise<void> {
    await this.assertCanChange(id, actor);
    await this.prisma.comment.deleteMany({ where: { id } });
  }

  private async assertCanChange(id: number, actor: CurrentUserData) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { authorId: true },
    });
    if (!comment) throw this.notFound();
    if (!canChangeComment(actor, comment)) {
      throw new ForbiddenException('You can only change your own comments.');
    }
  }

  private notFound() {
    return new NotFoundException('This comment no longer exists.');
  }
}
