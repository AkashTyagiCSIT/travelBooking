import request from 'supertest';
import app from '../app';
import User from '../models/User';
import Package from '../models/Package';
import { generateAccessToken } from '../utils/jwt';

describe('API Smoke Tests', () => {
  let adminToken: string;
  let userToken: string;
  let testPackage: any;

  beforeAll(async () => {
    // Create test users
    const adminUser = await User.create({
      name: 'Test Admin',
      email: 'admin@test.com',
      password: 'password123',
      role: 'admin',
    });

    const regularUser = await User.create({
      name: 'Test User',
      email: 'user@test.com',
      password: 'password123',
      role: 'user',
    });

    // Create test package
    testPackage = await Package.create({
      title: 'Test Package',
      slug: 'test-package',
      images: ['https://example.com/image.jpg'],
      description: 'A test travel package',
      destinations: ['Test City'],
      durationDays: 5,
      hotels: [{ name: 'Test Hotel', stars: 4, city: 'Test City' }],
      mealsIncluded: true,
      transportOptions: ['bus', 'train'],
      guideAvailable: true,
      basePrice: 5000,
    });

    // Generate tokens
    adminToken = generateAccessToken({
      userId: adminUser._id.toString(),
      email: adminUser.email,
      role: adminUser.role,
    });

    userToken = generateAccessToken({
      userId: regularUser._id.toString(),
      email: regularUser.email,
      role: regularUser.role,
    });
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app).get('/health');
      expect(response.status).toBe(200);
      expect(response.body.status).toBe('OK');
    });
  });

  describe('Authentication', () => {
    it('should register a new user', async () => {
      const response = await request(app)
        .post('/api/auth/register')
        .send({
          name: 'New User',
          email: 'newuser@test.com',
          password: 'password123',
        });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('User registered successfully');
      expect(response.body.user.email).toBe('newuser@test.com');
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@test.com',
          password: 'password123',
        });

      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Login successful');
      expect(response.body.accessToken).toBeDefined();
    });

    it('should reject invalid login credentials', async () => {
      const response = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@test.com',
          password: 'wrongpassword',
        });

      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Invalid credentials');
    });
  });

  describe('Packages', () => {
    it('should get packages list', async () => {
      const response = await request(app).get('/api/packages');
      expect(response.status).toBe(200);
      expect(response.body.packages).toBeDefined();
      expect(response.body.packages.length).toBeGreaterThan(0);
    });

    it('should get package by ID', async () => {
      const response = await request(app).get(`/api/packages/${testPackage._id}`);
      expect(response.status).toBe(200);
      expect(response.body.package._id).toBe(testPackage._id.toString());
    });

    it('should create package as admin', async () => {
      const response = await request(app)
        .post('/api/packages')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          title: 'New Package',
          slug: 'new-package',
          images: ['https://example.com/image.jpg'],
          description: 'A new travel package',
          destinations: ['New City'],
          durationDays: 7,
          hotels: [{ name: 'New Hotel', stars: 5, city: 'New City' }],
          mealsIncluded: true,
          transportOptions: ['bus', 'train', 'flight'],
          guideAvailable: true,
          basePrice: 8000,
        });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('Package created successfully');
    });

    it('should reject package creation without admin token', async () => {
      const response = await request(app)
        .post('/api/packages')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          title: 'Unauthorized Package',
          slug: 'unauthorized-package',
          images: ['https://example.com/image.jpg'],
          description: 'An unauthorized package',
          destinations: ['Unauthorized City'],
          durationDays: 3,
          hotels: [{ name: 'Unauthorized Hotel', stars: 3, city: 'Unauthorized City' }],
          mealsIncluded: false,
          transportOptions: ['bus'],
          guideAvailable: false,
          basePrice: 3000,
        });

      expect(response.status).toBe(403);
    });
  });

  describe('Protected Routes', () => {
    it('should reject access to protected route without token', async () => {
      const response = await request(app).get('/api/auth/me');
      expect(response.status).toBe(401);
      expect(response.body.message).toBe('Access token required');
    });

    it('should allow access to protected route with valid token', async () => {
      const response = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.body.user.email).toBe('user@test.com');
    });
  });

  describe('Booking Creation', () => {
    it('should create booking with valid data', async () => {
      const response = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          packageId: testPackage._id,
          startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days from now
          travelers: 2,
          transport: 'bus',
          guide: false,
        });

      expect(response.status).toBe(201);
      expect(response.body.message).toBe('Booking created successfully');
      expect(response.body.booking.priceBreakdown).toBeDefined();
    });
  });

  describe('Invoice Generation', () => {
    it('should generate invoice for valid booking', async () => {
      // First create a booking
      const bookingResponse = await request(app)
        .post('/api/bookings')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          packageId: testPackage._id,
          startDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
          travelers: 1,
          transport: 'train',
          guide: true,
        });

      const bookingId = bookingResponse.body.booking._id;

      // Generate invoice
      const response = await request(app)
        .get(`/api/bookings/${bookingId}/invoice`)
        .set('Authorization', `Bearer ${userToken}`);

      expect(response.status).toBe(200);
      expect(response.headers['content-type']).toBe('application/pdf');
    });
  });
});
