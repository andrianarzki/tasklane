import { getConnectionToken } from '@nestjs/mongoose';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Test } from '@nestjs/testing';
import { Role } from '@prisma/client';
import { Connection } from 'mongoose';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { setupApp } from '../src/setup-app';

export const PASSWORD = 'correct-horse-1';
export const API = '/api/v1';

export async function createApp() {
  const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
  const app = module.createNestApplication<NestExpressApplication>({ bodyParser: true });
  setupApp(app);
  await app.init();
  const prisma = app.get(PrismaService);
  await prisma.$executeRaw`TRUNCATE users, tasks, comments, refresh_tokens RESTART IDENTITY CASCADE`;
  await app.get<Connection>(getConnectionToken()).collection('events').deleteMany({});
  return { app, prisma };
}

export type Agent = ReturnType<typeof request.agent>;

/** Registers through the API, then sets the role directly, as an operator would. */
export async function signUp(
  app: NestExpressApplication,
  name: string,
  role: Role = 'member',
) {
  const agent = request.agent(app.getHttpServer());
  const response = await agent
    .post(`${API}/auth/register`)
    .send({ name, email: `${name}-${randomUUID()}@example.com`, password: PASSWORD })
    .expect(201);
  const { id, email } = response.body as { id: string; email: string };
  if (role !== 'member') {
    await app.get(PrismaService).user.update({ where: { id }, data: { role } });
  }
  return { agent, id, email };
}

/** Finds "name=value" in the Set-Cookie headers of a response. */
export function cookieFrom(response: request.Response, name: string): string {
  const cookies = (response.headers['set-cookie'] ?? []) as unknown as string[];
  const cookie = cookies.find((value) => value.startsWith(`${name}=`));
  if (!cookie) throw new Error(`No ${name} cookie in the response`);
  return cookie.split(';')[0];
}
