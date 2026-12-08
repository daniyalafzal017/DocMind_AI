import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/database/prisma', () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
    },
    workspaceMember: {
      findUnique: vi.fn(),
    },
    $transaction: vi.fn(),
  },
}));

import { createApp } from '../src/app';

describe('Backend Auth & Health API', () => {
  const app = createApp();

  it('GET /health returns 200 healthy status', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.service).toBe('docmind-backend');
  });

  it('GET /api/v1/auth/me returns 401 when unauthenticated', async () => {
    const res = await request(app).get('/api/v1/auth/me');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('UNAUTHORIZED');
  });

  it('POST /api/v1/auth/register rejects weak password and mismatched confirmPassword', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Test User',
      email: 'test@dareem.ai',
      password: 'weak',
      confirmPassword: 'different',
    });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/v1/documents returns 401 without session cookie', async () => {
    const res = await request(app).get('/api/v1/documents');
    expect(res.status).toBe(401);
  });
});
