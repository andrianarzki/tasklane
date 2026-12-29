import 'dotenv/config';
import { hash } from '@node-rs/argon2';
import { Prisma, PrismaClient, User } from '@prisma/client';
import mongoose from 'mongoose';
import { randomUUID } from 'node:crypto';
import { EventName } from '../src/events/event-names';
import { TrackedEvent, TrackedEventSchema } from '../src/events/event.schema';
import {
  commentTexts,
  DEMO_PASSWORD,
  firstTaskComments,
  firstTaskDescription,
  tasks,
  UserKey,
  users,
} from './seed-data';

const MINUTE = 60_000;
const DAY = 24 * 60 * MINUTE;
const prisma = new PrismaClient();
const now = Date.now();

/** Midnight UTC of the local calendar day, which is how @db.Date values are stored. */
function dueDate(days: number | null): Date | null {
  if (days === null) return null;
  const today = new Date(now);
  return new Date(
    Date.UTC(today.getFullYear(), today.getMonth(), today.getDate() + days),
  );
}

async function clear() {
  await prisma.$executeRaw`TRUNCATE users, tasks, comments, refresh_tokens RESTART IDENTITY CASCADE`;
}

async function seedPostgres(): Promise<Record<UserKey, User>> {
  const passwordHash = await hash(DEMO_PASSWORD);
  const people = {} as Record<UserKey, User>;
  for (const { key, ...data } of users) {
    people[key] = await prisma.user.create({ data: { ...data, passwordHash } });
  }

  const creators: UserKey[] = ['dewi', 'sari', 'bima', 'raka'];
  const comments: Prisma.CommentCreateManyInput[] = [];
  for (const [index, row] of tasks.entries()) {
    const [title, status, priority, assignee, due, commentCount] = row;
    const createdAt = new Date(now - (20 - (index % 12)) * DAY);
    const task = await prisma.task.create({
      data: {
        title,
        status,
        priority,
        description: index === 0 ? firstTaskDescription : '',
        dueDate: dueDate(due),
        creatorId: people[creators[index % creators.length]].id,
        assigneeId: assignee && people[assignee].id,
        createdAt,
      },
    });
    for (let i = 0; i < commentCount; i++) {
      const [author, body]: [UserKey, string] =
        index === 0
          ? firstTaskComments[i]
          : [
              users[(index + i) % users.length].key,
              commentTexts[(index + i) % commentTexts.length],
            ];
      const time = new Date(now - (commentCount - i) * 5 * 60 * MINUTE);
      comments.push({
        taskId: task.id,
        authorId: people[author].id,
        body,
        createdAt: time,
        updatedAt: time,
      });
    }
  }
  await prisma.comment.createMany({ data: comments });
  return people;
}

/** Realistic short visits over the last two weeks: log in, browse, do something. */
async function seedMongo(people: Record<UserKey, User>) {
  const Event = mongoose.model(TrackedEvent.name, TrackedEventSchema);
  await Event.init();
  await Event.deleteMany({});

  const events: TrackedEvent[] = [];
  for (let visit = 0; visit < 36; visit++) {
    const { id, name, role } = people[users[visit % users.length].key];
    const sessionId = randomUUID();
    const taskId = (visit % tasks.length) + 1;
    const start = now - 10 * MINUTE - (36 - visit) * 9 * 60 * MINUTE;
    const steps: [EventName, string, Record<string, unknown>][] = [
      ['page_viewed', '/login', {}],
      ['user_logged_in', '/login', { method: 'password' }],
      ['page_viewed', '/tasks', {}],
      ['task_filter_applied', '/tasks', { status: 'in_review' }],
      ['task_viewed', `/tasks/${taskId}`, { task_id: taskId }],
      visit % 2 === 0
        ? [
            'task_status_changed',
            `/tasks/${taskId}`,
            { task_id: taskId, from: 'todo', to: 'in_progress' },
          ]
        : [
            'comment_added',
            `/tasks/${taskId}`,
            { task_id: taskId, comment_id: visit + 1 },
          ],
    ];
    steps.forEach(([eventName, page, properties], step) => {
      const time = new Date(start + step * 40_000);
      events.push({
        eventId: randomUUID(),
        name: eventName,
        page,
        sessionId,
        user: step === 0 ? null : { id, name, role },
        properties,
        occurredAt: time,
        receivedAt: time,
      });
    });
  }
  await Event.insertMany(events);
  return events.length;
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Refusing to add demo accounts in production.');
  }
  const reset = process.argv.includes('--reset');
  if (!reset && (await prisma.user.count()) > 0) {
    console.log('The database already has users, so nothing was changed.');
    console.log('Use "npm run db:reset" to delete everything and seed again.');
    return;
  }

  // Connect first, so a missing MongoDB doesn't leave a half-seeded app behind.
  await mongoose.connect(process.env.MONGODB_URI!, { serverSelectionTimeoutMS: 5000 });
  if (reset) await clear();
  const people = await seedPostgres();
  const eventCount = await seedMongo(people);

  console.log(
    `Added ${users.length} users, ${tasks.length} tasks and ${eventCount} events.`,
  );
  console.log(`Demo password for every account: ${DEMO_PASSWORD}`);
  users.forEach(({ email, role }) => console.log(`  ${role.padEnd(8)} ${email}`));
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
    await prisma.$disconnect();
  });
