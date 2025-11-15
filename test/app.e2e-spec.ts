import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { AppModule } from '../src/app.module';

describe('Autochek API (e2e)', () => {
  let app: INestApplication;
  let vehicleId: string;
  let loanApplicationId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();

    // Apply the same configuration as main.ts
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    );

    app.setGlobalPrefix('api/v1');

    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Vehicles Module', () => {
    it('POST /api/v1/vehicles - should create a vehicle', async () => {
      // Try to create, if it exists, get it by VIN
      const createResponse = await request(app.getHttpServer())
        .post('/api/v1/vehicles')
        .send({
          vin: '1HGBH41JXMN109186',
          make: 'Toyota',
          model: 'Camry',
          year: 2020,
          mileage: 25000,
          color: 'Silver',
        });

      if (createResponse.status === 201) {
        expect(createResponse.body).toHaveProperty('id');
        expect(createResponse.body.vin).toBe('1HGBH41JXMN109186');
        vehicleId = createResponse.body.id;
      } else if (createResponse.status === 409) {
        // Vehicle already exists, get it by VIN
        const getResponse = await request(app.getHttpServer())
          .get('/api/v1/vehicles/vin/1HGBH41JXMN109186')
          .expect(200);
        vehicleId = getResponse.body.id;
      } else {
        throw new Error(`Unexpected status: ${createResponse.status}`);
      }
    });

    it('GET /api/v1/vehicles - should return all vehicles (array)', () => {
      return request(app.getHttpServer())
        .get('/api/v1/vehicles')
        .expect(200)
        .then((response) => {
          expect(Array.isArray(response.body)).toBe(true);
          expect(response.body.length).toBeGreaterThan(0);
        });
    });

    it('GET /api/v1/vehicles?page=1&limit=2 - should return paginated vehicles', () => {
      return request(app.getHttpServer())
        .get('/api/v1/vehicles?page=1&limit=2')
        .expect(200)
        .then((response) => {
          expect(response.body).toHaveProperty('data');
          expect(response.body).toHaveProperty('meta');
          expect(Array.isArray(response.body.data)).toBe(true);
          expect(response.body.meta).toHaveProperty('page', 1);
          expect(response.body.meta).toHaveProperty('limit', 2);
          expect(response.body.meta).toHaveProperty('total');
          expect(response.body.meta).toHaveProperty('totalPages');
          expect(response.body.meta).toHaveProperty('hasNextPage');
          expect(response.body.meta).toHaveProperty('hasPreviousPage');
        });
    });

    it('GET /api/v1/vehicles/:id - should return a vehicle by ID', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/vehicles/${vehicleId}`)
        .expect(200)
        .then((response) => {
          expect(response.body.id).toBe(vehicleId);
        });
    });

    it('PATCH /api/v1/vehicles/:id - should update a vehicle', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/vehicles/${vehicleId}`)
        .send({ mileage: 30000 })
        .expect(200)
        .then((response) => {
          expect(response.body.mileage).toBe(30000);
        });
    });
  });

  describe('Valuations Module', () => {
    it('POST /api/v1/valuations - should create a valuation', () => {
      return request(app.getHttpServer())
        .post('/api/v1/valuations')
        .send({
          vin: '1HGBH41JXMN109186',
          vehicleId: vehicleId,
        })
        .expect(201)
        .then((response) => {
          expect(response.body).toHaveProperty('id');
          expect(response.body).toHaveProperty('estimatedValue');
          expect(response.body.vehicleId).toBe(vehicleId);
        });
    });

    it('GET /api/v1/valuations - should return all valuations (array)', () => {
      return request(app.getHttpServer())
        .get('/api/v1/valuations')
        .expect(200)
        .then((response) => {
          expect(Array.isArray(response.body)).toBe(true);
        });
    });

    it('GET /api/v1/valuations?page=1&limit=2 - should return paginated valuations', () => {
      return request(app.getHttpServer())
        .get('/api/v1/valuations?page=1&limit=2')
        .expect(200)
        .then((response) => {
          expect(response.body).toHaveProperty('data');
          expect(response.body).toHaveProperty('meta');
          expect(response.body.meta.page).toBe(1);
          expect(response.body.meta.limit).toBe(2);
        });
    });
  });

  describe('Loans Module', () => {
    it('POST /api/v1/loans - should create a loan application', () => {
      return request(app.getHttpServer())
        .post('/api/v1/loans')
        .send({
          vehicleId: vehicleId,
          applicantName: 'John Doe',
          applicantEmail: 'john.doe@example.com',
          applicantPhone: '+1234567890',
          requestedAmount: 8000,
          loanTerm: 60,
          creditScore: 720,
          monthlyIncome: 5000,
          monthlyExpenses: 1500,
        })
        .expect(201)
        .then((response) => {
          expect(response.body).toHaveProperty('id');
          expect(response.body).toHaveProperty('isEligible');
          expect(response.body).toHaveProperty('status');
          loanApplicationId = response.body.id;
          // Ensure loan is eligible for offer creation test
          expect(response.body.isEligible).toBe(true);
        });
    });

    it('GET /api/v1/loans - should return all loan applications (array)', () => {
      return request(app.getHttpServer())
        .get('/api/v1/loans')
        .expect(200)
        .then((response) => {
          expect(Array.isArray(response.body)).toBe(true);
        });
    });

    it('GET /api/v1/loans?page=1&limit=2 - should return paginated loan applications', () => {
      return request(app.getHttpServer())
        .get('/api/v1/loans?page=1&limit=2')
        .expect(200)
        .then((response) => {
          expect(response.body).toHaveProperty('data');
          expect(response.body).toHaveProperty('meta');
          expect(response.body.meta.page).toBe(1);
          expect(response.body.meta.limit).toBe(2);
        });
    });

    it('GET /api/v1/loans?status=under_review&page=1&limit=2 - should return paginated filtered loans', () => {
      return request(app.getHttpServer())
        .get('/api/v1/loans?status=under_review&page=1&limit=2')
        .expect(200)
        .then((response) => {
          expect(response.body).toHaveProperty('data');
          expect(response.body).toHaveProperty('meta');
          if (response.body.data.length > 0) {
            expect(response.body.data[0].status).toBe('under_review');
          }
        });
    });

    it('GET /api/v1/loans/:id - should return a loan application by ID', () => {
      return request(app.getHttpServer())
        .get(`/api/v1/loans/${loanApplicationId}`)
        .expect(200)
        .then((response) => {
          expect(response.body.id).toBe(loanApplicationId);
        });
    });

    it('PATCH /api/v1/loans/:id/status - should update loan status', () => {
      return request(app.getHttpServer())
        .patch(`/api/v1/loans/${loanApplicationId}/status`)
        .send({ status: 'under_review', reason: 'Under review by system' })
        .expect(200)
        .then((response) => {
          expect(response.body.status).toBe('under_review');
        });
    });
  });

  describe('Offers Module', () => {
    it('POST /api/v1/offers/auto/:loanApplicationId - should create an auto offer', async () => {
      // First ensure the loan is eligible and under review
      await request(app.getHttpServer())
        .patch(`/api/v1/loans/${loanApplicationId}/status`)
        .send({ status: 'under_review', reason: 'Ready for offer' })
        .expect(200);

      return request(app.getHttpServer())
        .post(`/api/v1/offers/auto/${loanApplicationId}`)
        .expect(201)
        .then((response) => {
          expect(response.body).toHaveProperty('id');
          expect(response.body).toHaveProperty('offeredAmount');
          expect(response.body).toHaveProperty('interestRate');
          expect(response.body).toHaveProperty('monthlyPayment');
        });
    });

    it('GET /api/v1/offers - should return all offers (array)', () => {
      return request(app.getHttpServer())
        .get('/api/v1/offers')
        .expect(200)
        .then((response) => {
          expect(Array.isArray(response.body)).toBe(true);
        });
    });

    it('GET /api/v1/offers?page=1&limit=2 - should return paginated offers', () => {
      return request(app.getHttpServer())
        .get('/api/v1/offers?page=1&limit=2')
        .expect(200)
        .then((response) => {
          expect(response.body).toHaveProperty('data');
          expect(response.body).toHaveProperty('meta');
          expect(response.body.meta.page).toBe(1);
          expect(response.body.meta.limit).toBe(2);
        });
    });
  });
});

