import { JwtService } from '@nestjs/jwt';
import { NestExpressApplication } from '@nestjs/platform-express';
import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { API, createApp, signUp } from './helpers';

type User = Awaited<ReturnType<typeof signUp>>;

const event = (overrides: object = {}) => ({
  eventId: randomUUID(),
  name: 'page_viewed',
  page: '/tasks',
  sessionId: randomUUID(),
  occurredAt: new Date().toISOString(),
  properties: {},
  ...overrides,
});

describe('Events', () => {
  let app: NestExpressApplication;
  let admin: User, member: User;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => {
    ({ app } = await createApp());
    admin = await signUp(app, 'admin', 'admin');
    member = await signUp(app, 'member');
  });
  afterAll(() => app.close());

  it('stores an event that an admin can read back', async () => {
    const sent = event({ name: 'task_created', properties: { task_id: 7 } });
    const response = await member.agent.post(`${API}/events`).send({ events: [sent] });
    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({ stored: 1, duplicates: 0 });

    const stored = await admin.agent.get(`${API}/events/${sent.eventId}`).expect(200);
    expect(stored.body).toMatchObject({
      ...sent,
      user: { id: member.id, name: 'member', role: 'member' },
      receivedAt: response.body.receivedAt,
    });
  });

  it('stores a repeated event once', async () => {
    const sent = event();
    await member.agent
      .post(`${API}/events`)
      .send({ events: [sent] })
      .expect(201);
    const again = await member.agent
      .post(`${API}/events`)
      .send({ events: [sent, event()] })
      .expect(201);
    expect(again.body).toMatchObject({ stored: 1, duplicates: 1 });
  });

  it('accepts anonymous events and refuses a user claimed by the client', async () => {
    const sent = event({ page: '/login' });
    await http()
      .post(`${API}/events`)
      .send({ events: [sent] })
      .expect(201);
    const stored = await admin.agent.get(`${API}/events/${sent.eventId}`).expect(200);
    expect(stored.body.user).toBeNull();
    await http()
      .post(`${API}/events`)
      .send({ events: [event({ user: { id: admin.id } })] })
      .expect(400);
  });

  it('attributes events to an expired session without granting access', async () => {
    const token = await app
      .get(JwtService, { strict: false })
      .signAsync({ sub: member.id }, { expiresIn: -60 });
    const sent = event();
    await http()
      .post(`${API}/events`)
      .set('Cookie', `tl_access=${token}`)
      .send({ events: [sent] })
      .expect(201);
    const stored = await admin.agent.get(`${API}/events/${sent.eventId}`).expect(200);
    expect(stored.body.user.id).toBe(member.id);
    await http().get(`${API}/tasks`).set('Cookie', `tl_access=${token}`).expect(401);
  });

  it('validates names, pages, properties and batch size', async () => {
    const invalid = [
      event({ name: 'made_up' }),
      event({ page: '/login?token=secret' }),
      event({ properties: { nested: { deep: true } } }),
      event({ properties: { $where: 'x' } }),
      event({ properties: { text: 'x'.repeat(201) } }),
    ];
    for (const item of invalid) {
      await http()
        .post(`${API}/events`)
        .send({ events: [item] })
        .expect(400);
    }
    const tooMany = Array.from({ length: 21 }, () => event());
    await http().post(`${API}/events`).send({ events: tooMany }).expect(400);
  });

  it('is only readable by admins', async () => {
    const manager = await signUp(app, 'manager', 'manager');
    for (const { agent } of [member, manager]) {
      await agent.get(`${API}/events`).expect(403);
      await agent.get(`${API}/events/${randomUUID()}`).expect(403);
    }
    await http().get(`${API}/events`).expect(401);
  });

  it('filters by name, user and date', async () => {
    const reader = await signUp(app, 'reader');
    const before = new Date().toISOString();
    await reader.agent
      .post(`${API}/events`)
      .send({ events: [event({ name: 'task_searched' }), event()] })
      .expect(201);
    const total = async (query: string) =>
      (await admin.agent.get(`${API}/events?${query}`).expect(200)).body.meta.total;
    expect(await total(`userId=${reader.id}`)).toBe(2);
    expect(await total(`userId=${reader.id}&name=task_searched`)).toBe(1);
    expect(await total(`userId=${reader.id}&from=${before}`)).toBe(2);
    expect(await total(`userId=${reader.id}&to=${before}`)).toBe(0);
  });

  it('reports healthy databases', async () => {
    await http().get(`${API}/health`).expect(200, { status: 'ok' });
  });
});
