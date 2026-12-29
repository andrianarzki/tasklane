import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { CurrentUserData } from '../auth/auth.decorators';
import { toPage } from '../common/pagination';
import { PrismaService } from '../prisma/prisma.service';
import { ListTasksQuery } from './dto/list-tasks.query';
import { CreateTaskDto, UpdateTaskDto } from './dto/task.dto';
import { canDeleteTask, canEditTask } from './task.policy';
import { buildTaskOrder, buildTaskWhere } from './task.query';

const person = { select: { id: true, name: true } };
const listSelect = {
  id: true,
  title: true,
  status: true,
  priority: true,
  dueDate: true,
  createdAt: true,
  updatedAt: true,
  creatorId: true,
  assigneeId: true,
  creator: person,
  assignee: person,
  _count: { select: { comments: true } },
} satisfies Prisma.TaskSelect;
const detailSelect = { ...listSelect, description: true } satisfies Prisma.TaskSelect;

type TaskRow = Prisma.TaskGetPayload<{ select: typeof listSelect }>;

function present<T extends TaskRow>(task: T, actor: CurrentUserData) {
  const { _count, creatorId, assigneeId, dueDate, ...rest } = task;
  return {
    ...rest,
    dueDate: dueDate ? dueDate.toISOString().slice(0, 10) : null,
    commentCount: _count.comments,
    permissions: {
      canEdit: canEditTask(actor, { creatorId, assigneeId }),
      canDelete: canDeleteTask(actor, { creatorId, assigneeId }),
    },
  };
}

const toDate = (value: string | null | undefined) => (value ? new Date(value) : value);

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async list(query: ListTasksQuery, actor: CurrentUserData) {
    const where = buildTaskWhere(query);
    const [tasks, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where,
        select: listSelect,
        orderBy: buildTaskOrder(query),
        skip: (query.page - 1) * query.limit,
        take: query.limit,
      }),
      this.prisma.task.count({ where }),
    ]);
    return toPage(
      tasks.map((task) => present(task, actor)),
      total,
      query,
    );
  }

  async get(id: number, actor: CurrentUserData) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      select: detailSelect,
    });
    if (!task) throw this.notFound();
    return present(task, actor);
  }

  async create(dto: CreateTaskDto, actor: CurrentUserData) {
    const task = await this.write(() =>
      this.prisma.task.create({
        data: { ...dto, dueDate: toDate(dto.dueDate), creatorId: actor.id },
        select: detailSelect,
      }),
    );
    return present(task, actor);
  }

  async update(id: number, dto: UpdateTaskDto, actor: CurrentUserData) {
    const current = await this.findOwnership(id);
    if (!canEditTask(actor, current)) {
      throw new ForbiddenException(
        'You can only edit tasks you created or are assigned to.',
      );
    }
    const task = await this.write(() =>
      this.prisma.task.update({
        where: { id },
        data: { ...dto, dueDate: toDate(dto.dueDate) },
        select: detailSelect,
      }),
    );
    return present(task, actor);
  }

  async remove(id: number, actor: CurrentUserData): Promise<void> {
    const current = await this.findOwnership(id);
    if (!canDeleteTask(actor, current)) {
      throw new ForbiddenException('You can only delete tasks you created.');
    }
    await this.write(() =>
      this.prisma.task.delete({ where: { id }, select: { id: true } }),
    );
  }

  private async findOwnership(id: number) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      select: { creatorId: true, assigneeId: true },
    });
    if (!task) throw this.notFound();
    return task;
  }

  /** Turns database errors the client can act on into proper responses. */
  private async write<T>(operation: () => Promise<T>): Promise<T> {
    try {
      return await operation();
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError) {
        if (error.code === 'P2025') throw this.notFound();
        if (error.code === 'P2003') {
          const message = 'This person no longer exists. Choose someone else.';
          throw new BadRequestException({ message, errors: { assigneeId: [message] } });
        }
      }
      throw error;
    }
  }

  private notFound() {
    return new NotFoundException('This task no longer exists.');
  }
}
