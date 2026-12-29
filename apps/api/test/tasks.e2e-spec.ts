import { NestExpressApplication } from '@nestjs/platform-express';
import { API, createApp, signUp } from './helpers';

type User = Awaited<ReturnType<typeof signUp>>;

describe('Tasks and comments', () => {
  let app: NestExpressApplication;
  let admin: User, manager: User, member: User, other: User;

  beforeAll(async () => {
    ({ app } = await createApp());
    admin = await signUp(app, 'admin', 'admin');
    manager = await signUp(app, 'manager', 'manager');
    member = await signUp(app, 'member');
    other = await signUp(app, 'other');
  });
  afterAll(() => app.close());

  const create = async (user: User, body: object) =>
    (await user.agent.post(`${API}/tasks`).send(body).expect(201)).body;
  const titles = async (query: string) => {
    const response = await member.agent.get(`${API}/tasks?${query}`).expect(200);
    return response.body.data.map((task: { title: string }) => task.title);
  };

  describe('create and update', () => {
    it('applies defaults and returns permissions', async () => {
      const task = await create(member, { title: '  Write docs  ' });
      expect(task).toMatchObject({
        title: 'Write docs',
        status: 'todo',
        priority: 'medium',
        dueDate: null,
        assignee: null,
        commentCount: 0,
        creator: { id: member.id },
        permissions: { canEdit: true, canDelete: true },
      });
    });

    it('explains which fields are wrong', async () => {
      const response = await member.agent
        .post(`${API}/tasks`)
        .send({ title: ' ', status: 'later', dueDate: '2027-02-30', creatorId: other.id })
        .expect(400);
      expect(Object.keys(response.body.errors).sort()).toEqual([
        'creatorId',
        'dueDate',
        'status',
        'title',
      ]);
    });

    it('can clear the assignee and due date but not the title', async () => {
      const task = await create(member, {
        title: 'Clear me',
        assigneeId: other.id,
        dueDate: '2027-01-04',
      });
      expect(task.dueDate).toBe('2027-01-04');
      const response = await member.agent
        .patch(`${API}/tasks/${task.id}`)
        .send({ assigneeId: null, dueDate: null })
        .expect(200);
      expect(response.body).toMatchObject({
        title: 'Clear me',
        assignee: null,
        dueDate: null,
      });
      await member.agent
        .patch(`${API}/tasks/${task.id}`)
        .send({ title: null })
        .expect(400);
    });

    it('rejects an assignee who does not exist', async () => {
      const response = await member.agent
        .post(`${API}/tasks`)
        .send({ title: 'Ghost', assigneeId: '00000000-0000-4000-8000-000000000000' })
        .expect(400);
      expect(response.body.errors).toHaveProperty('assigneeId');
    });

    it('returns 404 for ids that cannot exist', async () => {
      for (const id of ['999999', '0', 'abc', '99999999999']) {
        await member.agent.get(`${API}/tasks/${id}`).expect(404);
      }
    });
  });

  describe('roles', () => {
    it('lets a member edit an assigned task but not delete it', async () => {
      const task = await create(admin, { title: 'Assigned', assigneeId: member.id });
      const url = `${API}/tasks/${task.id}`;
      const response = await member.agent.patch(url).send({ status: 'done' }).expect(200);
      expect(response.body.permissions).toEqual({ canEdit: true, canDelete: false });
      await member.agent.delete(url).expect(403);
    });

    it("keeps members away from other people's tasks", async () => {
      const task = await create(admin, { title: 'Not yours' });
      const url = `${API}/tasks/${task.id}`;
      const response = await member.agent.get(url).expect(200);
      expect(response.body.permissions).toEqual({ canEdit: false, canDelete: false });
      await member.agent.patch(url).send({ title: 'Mine' }).expect(403);
      await member.agent.delete(url).expect(403);
    });

    it('lets managers and admins edit and delete every task', async () => {
      for (const user of [manager, admin]) {
        const task = await create(member, { title: 'Managed' });
        const url = `${API}/tasks/${task.id}`;
        await user.agent.patch(url).send({ priority: 'high' }).expect(200);
        await user.agent.delete(url).expect(204);
        await user.agent.get(url).expect(404);
      }
    });
  });

  describe('list', () => {
    beforeAll(async () => {
      await create(member, {
        title: 'list alpha',
        priority: 'urgent',
        dueDate: '2027-03-01',
      });
      await create(member, {
        title: 'list beta',
        priority: 'low',
        dueDate: '2027-01-01',
      });
      await create(member, { title: 'list gamma', status: 'done', assigneeId: other.id });
      await create(member, { title: 'list 100% done', description: 'Mentions ZEBRA' });
    });

    it('paginates without repeating or losing rows', async () => {
      const seen: string[] = [];
      for (const page of [1, 2]) {
        const response = await member.agent
          .get(`${API}/tasks?search=list&limit=2&page=${page}&sortBy=status`)
          .expect(200);
        expect(response.body.meta).toEqual({ page, limit: 2, total: 4, totalPages: 2 });
        seen.push(...response.body.data.map((task: { title: string }) => task.title));
      }
      expect(new Set(seen).size).toBe(4);
    });

    it('searches title and description and treats wildcards as text', async () => {
      expect(await titles('search=zebra')).toEqual(['list 100% done']);
      expect(await titles('search=100%25')).toEqual(['list 100% done']);
      expect(await titles('search=list_alpha')).toEqual([]);
    });

    it('filters by status, priority and assignee', async () => {
      expect(await titles('search=list&status=done')).toEqual(['list gamma']);
      expect((await titles('search=list&priority=urgent,low')).sort()).toEqual([
        'list alpha',
        'list beta',
      ]);
      expect(await titles(`search=list&assigneeId=${other.id}`)).toEqual(['list gamma']);
      expect(await titles('search=list&assigneeId=unassigned')).toHaveLength(3);
    });

    it('sorts, and keeps tasks without a due date last', async () => {
      const ascending = await titles('search=list&sortBy=dueDate');
      expect(ascending.slice(0, 2)).toEqual(['list beta', 'list alpha']);
      const descending = await titles('search=list&sortBy=dueDate&sortOrder=desc');
      expect(descending.slice(0, 2)).toEqual(['list alpha', 'list beta']);
      const priority = await titles('search=list&sortBy=priority&sortOrder=desc');
      expect(priority[0]).toBe('list alpha');
      expect(priority[3]).toBe('list beta');
      for (const field of ['title', 'assignee', 'comments', 'updatedAt']) {
        expect(await titles(`search=list&sortBy=${field}`)).toHaveLength(4);
      }
    });

    it('rejects unknown sort fields and oversized pages', async () => {
      await member.agent.get(`${API}/tasks?sortBy=passwordHash`).expect(400);
      await member.agent.get(`${API}/tasks?limit=1000`).expect(400);
    });
  });

  describe('comments', () => {
    it('lists oldest first and only lets the author change a comment', async () => {
      const task = await create(admin, { title: 'Discuss' });
      const url = `${API}/tasks/${task.id}/comments`;
      const first = (await member.agent.post(url).send({ body: 'First' }).expect(201))
        .body;
      await other.agent.post(url).send({ body: 'Second' }).expect(201);

      const list = await member.agent.get(url).expect(200);
      expect(list.body.data.map((c: { body: string }) => c.body)).toEqual([
        'First',
        'Second',
      ]);
      expect(
        list.body.data.map(
          (c: { permissions: { canChange: boolean } }) => c.permissions.canChange,
        ),
      ).toEqual([true, false]);

      const comment = `${API}/comments/${first.id}`;
      await admin.agent.patch(comment).send({ body: 'Changed' }).expect(403);
      await admin.agent.delete(comment).expect(403);
      await member.agent.patch(comment).send({ body: 'Edited' }).expect(200);
      await member.agent.delete(comment).expect(204);
      const after = await member.agent.get(`${API}/tasks/${task.id}`).expect(200);
      expect(after.body.commentCount).toBe(1);
    });

    it('rejects empty and oversized comments and missing tasks', async () => {
      const task = await create(admin, { title: 'Limits' });
      const url = `${API}/tasks/${task.id}/comments`;
      await member.agent.post(url).send({ body: '   ' }).expect(400);
      await member.agent
        .post(url)
        .send({ body: 'x'.repeat(2001) })
        .expect(400);
      await member.agent
        .post(`${API}/tasks/999999/comments`)
        .send({ body: 'Hi' })
        .expect(404);
    });

    it('deletes comments together with their task', async () => {
      const task = await create(member, { title: 'Temporary' });
      const comment = await other.agent
        .post(`${API}/tasks/${task.id}/comments`)
        .send({ body: 'Bye' })
        .expect(201);
      await member.agent.delete(`${API}/tasks/${task.id}`).expect(204);
      await other.agent.delete(`${API}/comments/${comment.body.id}`).expect(404);
    });
  });
});
