import request from 'supertest';
import { createApp } from '@/app';
import { hashPassword, verifyPassword } from '@/utils/crypto';
import { signAccessToken, verifyAccessToken } from '@/utils/jwt';
import { prisma } from '@/config/prisma';

jest.mock('@/config/prisma', () => ({
  prisma: {
    user: {
      findUnique: jest.fn(),
      create: jest.fn(),
    },
    role: {
      upsert: jest.fn(),
    },
    refreshToken: {
      create: jest.fn(),
      findUnique: jest.fn(),
      update: jest.fn(),
      updateMany: jest.fn(),
    },
    $disconnect: jest.fn(),
  },
}));

const app = createApp();

describe('Authentication & RBAC', () => {
  it('hashes and verifies passwords securely', async () => {
    const hash = await hashPassword('Boutique@2026');
    expect(hash).not.toBe('Boutique@2026');
    expect(await verifyPassword('Boutique@2026', hash)).toBe(true);
    expect(await verifyPassword('WrongPass', hash)).toBe(false);
  });

  it('signs and verifies access tokens', () => {
    const token = signAccessToken({ sub: 'u1', email: 'c@example.com', role: 'CUSTOMER' });
    const payload = verifyAccessToken(token);
    expect(payload.sub).toBe('u1');
    expect(payload.role).toBe('CUSTOMER');
  });

  it('rejects unauthenticated access to cart and admin endpoints', async () => {
    const cartRes = await request(app).get('/api/v1/cart');
    expect(cartRes.status).toBe(401);

    const adminRes = await request(app).get('/api/v1/dashboard/overview');
    expect(adminRes.status).toBe(401);
  });

  it('blocks CUSTOMER role from accessing admin endpoints', async () => {
    const customerToken = signAccessToken({
      sub: 'cust-1',
      email: 'customer@example.com',
      role: 'CUSTOMER',
    });

    const res = await request(app)
      .get('/api/v1/dashboard/overview')
      .set('Authorization', `Bearer ${customerToken}`);

    expect(res.status).toBe(403);
  });

  it('rejects customer login with invalid password', async () => {
    const hash = await hashPassword('CorrectPass123');
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'cust-1',
      email: 'ananya@example.com',
      fullName: 'Ananya',
      phone: '9876543210',
      passwordHash: hash,
      isActive: true,
      role: { name: 'CUSTOMER' },
    });

    const res = await request(app).post('/api/v1/auth/login').send({
      email: 'ananya@example.com',
      password: 'WrongPassword',
    });

    expect(res.status).toBe(401);
  });

  it('blocks CUSTOMER from logging in via admin login endpoint', async () => {
    const hash = await hashPassword('CorrectPass123');
    (prisma.user.findUnique as jest.Mock).mockResolvedValueOnce({
      id: 'cust-1',
      email: 'ananya@example.com',
      fullName: 'Ananya',
      phone: '9876543210',
      passwordHash: hash,
      isActive: true,
      role: { name: 'CUSTOMER' },
    });

    const res = await request(app).post('/api/v1/auth/admin/login').send({
      email: 'ananya@example.com',
      password: 'CorrectPass123',
    });

    expect(res.status).toBe(403);
  });
});
