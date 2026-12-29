import { NestExpressApplication } from '@nestjs/platform-express';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service';
import { API, cookieFrom, createApp, PASSWORD, signUp } from './helpers';

describe('Auth', () => {
  let app: NestExpressApplication;
  let prisma: PrismaService;
  const http = () => request(app.getHttpServer());

  beforeAll(async () => ({ app, prisma } = await createApp()));
  afterAll(() => app.close());

  it('registers a member, signs them in and hides the password hash', async () => {
    const response = await http()
      .post(`${API}/auth/register`)
      .send({ name: '  Raka  ', email: 'Raka@Example.com', password: PASSWORD })
      .expect(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      name: 'Raka',
      email: 'raka@example.com',
      role: 'member',
    });
    await http()
      .get(`${API}/auth/me`)
      .set('Cookie', cookieFrom(response, 'tl_access'))
      .expect(200);
  });

  it('refuses a role chosen by the client', async () => {
    const response = await http()
      .post(`${API}/auth/register`)
      .send({ name: 'Eve', email: 'eve@example.com', password: PASSWORD, role: 'admin' })
      .expect(400);
    expect(response.body.errors).toHaveProperty('role');
    expect(await prisma.user.count({ where: { email: 'eve@example.com' } })).toBe(0);
  });

  it('reports a duplicate email on the email field', async () => {
    const { email } = await signUp(app, 'sari');
    const response = await http()
      .post(`${API}/auth/register`)
      .send({ name: 'Other', email: email.toUpperCase(), password: PASSWORD })
      .expect(409);
    expect(response.body.errors.email).toHaveLength(1);
  });

  it('answers the same way for a wrong password and an unknown email', async () => {
    const { email } = await signUp(app, 'bima');
    const wrong = await http()
      .post(`${API}/auth/login`)
      .send({ email, password: 'wrong-password' })
      .expect(401);
    const unknown = await http()
      .post(`${API}/auth/login`)
      .send({ email: 'nobody@example.com', password: 'wrong-password' })
      .expect(401);
    expect(wrong.body.message).toBe(unknown.body.message);
  });

  it('sets HttpOnly cookies and limits the refresh cookie to the auth path', async () => {
    const { email } = await signUp(app, 'dewi');
    const response = await http()
      .post(`${API}/auth/login`)
      .send({ email, password: PASSWORD })
      .expect(200);
    const cookies = response.headers['set-cookie'] as unknown as string[];
    expect(cookies).toHaveLength(2);
    cookies.forEach((cookie) => expect(cookie).toMatch(/HttpOnly/));
    expect(cookies.find((c) => c.startsWith('tl_refresh'))).toMatch(
      /Path=\/api\/v1\/auth;/,
    );
  });

  it('rejects requests without a session', async () => {
    await http().get(`${API}/tasks`).expect(401);
    await http().get(`${API}/tasks`).set('Cookie', 'tl_access=not-a-token').expect(401);
  });

  it('rotates refresh tokens and tolerates two tabs refreshing together', async () => {
    const { email } = await signUp(app, 'tabs');
    const login = await http()
      .post(`${API}/auth/login`)
      .send({ email, password: PASSWORD });
    const cookie = cookieFrom(login, 'tl_refresh');
    const results = await Promise.all([
      http().post(`${API}/auth/refresh`).set('Cookie', cookie),
      http().post(`${API}/auth/refresh`).set('Cookie', cookie),
    ]);
    expect(results.map((r) => r.status)).toEqual([204, 204]);
    expect(cookieFrom(results[0], 'tl_refresh')).not.toBe(cookie);
  });

  it('ends the whole session when an old refresh token is used again', async () => {
    const { email, id } = await signUp(app, 'stolen');
    const login = await http()
      .post(`${API}/auth/login`)
      .send({ email, password: PASSWORD });
    const oldCookie = cookieFrom(login, 'tl_refresh');
    const rotated = await http()
      .post(`${API}/auth/refresh`)
      .set('Cookie', oldCookie)
      .expect(204);
    // Move the rotation out of the grace period.
    await prisma.refreshToken.updateMany({
      where: { userId: id, rotatedAt: { not: null } },
      data: { rotatedAt: new Date(Date.now() - 60_000) },
    });
    await http().post(`${API}/auth/refresh`).set('Cookie', oldCookie).expect(401);
    await http()
      .post(`${API}/auth/refresh`)
      .set('Cookie', cookieFrom(rotated, 'tl_refresh'))
      .expect(401);
  });

  it('cannot refresh after logging out', async () => {
    const { email } = await signUp(app, 'leaving');
    const login = await http()
      .post(`${API}/auth/login`)
      .send({ email, password: PASSWORD });
    const cookie = cookieFrom(login, 'tl_refresh');
    await http().post(`${API}/auth/logout`).set('Cookie', cookie).expect(204);
    await http().post(`${API}/auth/refresh`).set('Cookie', cookie).expect(401);
  });

  it('refuses state-changing requests from other sites', async () => {
    const { agent } = await signUp(app, 'csrf');
    const send = (origin: string) =>
      agent.post(`${API}/tasks`).set('Origin', origin).send({ title: 'From a site' });
    await send('https://evil.example').expect(403);
    await send('http://localhost:3000').expect(201);
  });
});
