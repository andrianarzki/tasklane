import { Role } from '@prisma/client';

interface Actor {
  id: string;
  role: Role;
}

interface TaskOwnership {
  creatorId: string;
  assigneeId: string | null;
}

/**
 * The single place for task and comment rules:
 *
 *                 member             manager  admin
 * view, create    yes                yes      yes
 * edit            own or assigned    all      all
 * delete          own                all      all
 * change comment  only its author, whatever the role
 */
const managesAllTasks = (actor: Actor) =>
  actor.role === Role.admin || actor.role === Role.manager;

export const canEditTask = (actor: Actor, task: TaskOwnership) =>
  managesAllTasks(actor) || task.creatorId === actor.id || task.assigneeId === actor.id;

export const canDeleteTask = (actor: Actor, task: TaskOwnership) =>
  managesAllTasks(actor) || task.creatorId === actor.id;

export const canChangeComment = (actor: Actor, comment: { authorId: string }) =>
  comment.authorId === actor.id;
