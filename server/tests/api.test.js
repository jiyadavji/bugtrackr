process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_secret';

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const connectDB = require('../src/config/db');

const TEST_URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/bugtrackr_test';

let token;
let projectId;
let ticketId;
let secondTicketId;
let userId;

const auth = () => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
  await connectDB(TEST_URI);
  await mongoose.connection.dropDatabase(); // start clean
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('Auth', () => {
  test('register rejects missing fields', async () => {
    const res = await request(app).post('/api/auth/register').send({ email: 'a@b.com' });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  test('register rejects short password', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'a@b.com', password: '123' });
    expect(res.status).toBe(400);
  });

  test('register rejects invalid email', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: '123456' });
    expect(res.status).toBe(400);
  });

  test('register creates a user and returns a token (no password leaked)', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ravi', email: 'ravi@test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.password).toBeUndefined();
    token = res.body.token;
    userId = res.body.user.id;
  });

  test('duplicate email returns 409', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Ravi', email: 'RAVI@test.com', password: 'secret123' });
    expect(res.status).toBe(409);
  });

  test('login works with correct password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'ravi@test.com', password: 'secret123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  test('login fails with wrong password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'ravi@test.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  test('protected route without token returns 401', async () => {
    const res = await request(app).get('/api/projects');
    expect(res.status).toBe(401);
  });

  test('protected route with bad token returns 401', async () => {
    const res = await request(app).get('/api/projects').set({ Authorization: 'Bearer abc.def.ghi' });
    expect(res.status).toBe(401);
  });
});

describe('Projects', () => {
  test('create project requires a name', async () => {
    const res = await request(app).post('/api/projects').set(auth()).send({ description: 'x' });
    expect(res.status).toBe(400);
  });

  test('create and list projects', async () => {
    const create = await request(app).post('/api/projects').set(auth()).send({ name: 'Website', description: 'Main site' });
    expect(create.status).toBe(201);
    projectId = create.body.project._id;

    const list = await request(app).get('/api/projects').set(auth());
    expect(list.status).toBe(200);
    expect(list.body.projects).toHaveLength(1);
    expect(list.body.projects[0].ticketCount).toBe(0);
  });

  test('invalid project id returns 400', async () => {
    const res = await request(app).get('/api/projects/not-an-id').set(auth());
    expect(res.status).toBe(400);
  });

  test('unknown project id returns 404', async () => {
    const res = await request(app).get('/api/projects/64b7f0c2a1b2c3d4e5f60789').set(auth());
    expect(res.status).toBe(404);
  });

  test("another user cannot access someone else's project (403)", async () => {
    const other = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Other', email: 'other@test.com', password: 'secret123' });
    const res = await request(app)
      .get(`/api/projects/${projectId}`)
      .set({ Authorization: `Bearer ${other.body.token}` });
    expect(res.status).toBe(403);
  });
});

describe('Users', () => {
  test('list users omits email addresses', async () => {
    const res = await request(app).get('/api/users').set(auth());

    expect(res.status).toBe(200);
    const user = res.body.users.find((listedUser) => listedUser._id === userId);
    expect(user.name).toBe('Ravi');
    expect(user.email).toBeUndefined();
  });
});

describe('Tickets', () => {
  test('create ticket requires a title', async () => {
    const res = await request(app).post(`/api/projects/${projectId}/tickets`).set(auth()).send({ priority: 'high' });
    expect(res.status).toBe(400);
  });

  test('create ticket rejects invalid priority', async () => {
    const res = await request(app)
      .post(`/api/projects/${projectId}/tickets`)
      .set(auth())
      .send({ title: 'Bad', priority: 'urgent' });
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/Priority/);
  });

  test('create ticket uses defaults (medium / todo)', async () => {
    const res = await request(app)
      .post(`/api/projects/${projectId}/tickets`)
      .set(auth())
      .send({ title: 'Login button broken', description: 'Nothing happens on click' });
    expect(res.status).toBe(201);
    expect(res.body.ticket.priority).toBe('medium');
    expect(res.body.ticket.status).toBe('todo');
    ticketId = res.body.ticket._id;
  });

  test('create ticket with assignee', async () => {
    const res = await request(app)
      .post(`/api/projects/${projectId}/tickets`)
      .set(auth())
      .send({ title: 'Slow API', priority: 'high', assignee: userId });
    expect(res.status).toBe(201);
    expect(res.body.ticket.assignee.name).toBe('Ravi');
    secondTicketId = res.body.ticket._id;

    const projects = await request(app).get('/api/projects').set(auth());
    expect(projects.body.projects.find((project) => project._id === projectId).ticketCount).toBe(2);
  });

  test('ticket counts are independent per project', async () => {
    const emptyProject = await request(app).post('/api/projects').set(auth()).send({ name: 'Empty project' });
    expect(emptyProject.status).toBe(201);

    const res = await request(app).get('/api/projects').set(auth());
    expect(res.status).toBe(200);
    expect(res.body.projects.find((project) => project._id === projectId).ticketCount).toBe(2);
    expect(res.body.projects.find((project) => project._id === emptyProject.body.project._id).ticketCount).toBe(0);
  });

  test('filter tickets by priority', async () => {
    const res = await request(app).get(`/api/projects/${projectId}/tickets?priority=high`).set(auth());
    expect(res.status).toBe(200);
    expect(res.body.tickets).toHaveLength(1);
    expect(res.body.tickets[0].title).toBe('Slow API');
  });

  test('invalid priority filter returns 400', async () => {
    const res = await request(app).get(`/api/projects/${projectId}/tickets?priority=zzz`).set(auth());
    expect(res.status).toBe(400);
  });

  test('update ticket status', async () => {
    const res = await request(app).put(`/api/tickets/${ticketId}`).set(auth()).send({ status: 'in-progress' });
    expect(res.status).toBe(200);
    expect(res.body.ticket.status).toBe('in-progress');
  });

  test('update ticket rejects invalid status', async () => {
    const res = await request(app).put(`/api/tickets/${ticketId}`).set(auth()).send({ status: 'finished' });
    expect(res.status).toBe(400);
  });

  test('unassign a ticket with empty assignee', async () => {
    const list = await request(app).get(`/api/projects/${projectId}/tickets?priority=high`).set(auth());
    const id = list.body.tickets[0]._id;
    const res = await request(app).put(`/api/tickets/${id}`).set(auth()).send({ assignee: '' });
    expect(res.status).toBe(200);
    expect(res.body.ticket.assignee).toBeNull();
  });

  test('delete ticket', async () => {
    const res = await request(app).delete(`/api/tickets/${ticketId}`).set(auth());
    expect(res.status).toBe(200);
    const again = await request(app).delete(`/api/tickets/${ticketId}`).set(auth());
    expect(again.status).toBe(404);

    let projects = await request(app).get('/api/projects').set(auth());
    expect(projects.body.projects.find((project) => project._id === projectId).ticketCount).toBe(1);

    const deleteLast = await request(app).delete(`/api/tickets/${secondTicketId}`).set(auth());
    expect(deleteLast.status).toBe(200);
    projects = await request(app).get('/api/projects').set(auth());
    expect(projects.body.projects.find((project) => project._id === projectId).ticketCount).toBe(0);
  });
});

describe('Cleanup and misc', () => {
  test('deleting a project removes its tickets', async () => {
    const del = await request(app).delete(`/api/projects/${projectId}`).set(auth());
    expect(del.status).toBe(200);
    const Ticket = require('../src/models/Ticket');
    expect(await Ticket.countDocuments({ project: projectId })).toBe(0);
  });

  test('unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/nothing');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  test('malformed JSON returns 400', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{bad json');
    expect(res.status).toBe(400);
  });
});
