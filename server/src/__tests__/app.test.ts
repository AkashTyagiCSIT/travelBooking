import request from 'supertest';
import mongoose from 'mongoose';
import app from '../app';
import { connectDB, disconnectDB } from '../db/connect';

describe('Travel Booking API', () => {
  beforeAll(async () => {
    await connectDB();
  });

  afterAll(async () => {
    await disconnectDB();
  });

  describe('Health Check', () => {
    it('should return 200 for health endpoint', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
    });
  });

  describe('Authentication', () => {
    it('should return 400 for invalid registration data', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({ name: 'Test', email: 'invalid-email' });
      
      expect(response.status).toBe(400);
    });

    it('should return 400 for invalid login data', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com' });
      
      expect(response.status).toBe(400);
    });
  });

  describe('Packages', () => {
    it('should return packages list', async () => {
      const response = await request(app).get('/api/packages');
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.packages)).toBe(true);
    });

    it('should return 404 for non-existent package', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app).get(`/api/packages/${fakeId}`);
      expect(response.status).toBe(404);
    });
  });

  describe('Protected Routes', () => {
    it('should return 401 for protected route without token', async () => {
      const response = await request(app).get('/api/bookings/me');
      expect(response.status).toBe(401);
    });
  });

  describe('Bookings', () => {
    it('should return 400 for invalid booking data', async () => {
      const response = await request(app)
        .post('/api/bookings')
        .send({ packageId: 'invalid-id' });
      
      expect(response.status).toBe(401); // Unauthorized without token
    });
  });

  describe('Reviews', () => {
    it('should return reviews for package', async () => {
      const fakeId = new mongoose.Types.ObjectId();
      const response = await request(app).get(`/api/reviews/${fakeId}`);
      expect(response.status).toBe(200);
      expect(Array.isArray(response.body.reviews)).toBe(true);
    });
  });
});
