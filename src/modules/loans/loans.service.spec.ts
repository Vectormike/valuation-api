import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { LoansService } from './loans.service';
import { VehiclesService } from '../vehicles/vehicles.service';
import { ValuationsService } from '../valuations/valuations.service';
import { LoanApplication, LoanStatus } from '../../entities/loan-application.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { Valuation } from '../../entities/valuation.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

describe('LoansService', () => {
  let service: LoansService;
  let repository: Repository<LoanApplication>;
  let vehiclesService: VehiclesService;
  let valuationsService: ValuationsService;
  let configService: ConfigService;

  const mockVehicle: Vehicle = {
    id: 'vehicle-123',
    vin: '1HGBH41JXMN109186',
    make: 'Toyota',
    model: 'Camry',
    year: 2020,
    mileage: 25000,
    color: 'Silver',
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    bodyType: 'Sedan',
    engineSize: '2.5L',
    description: 'Test vehicle',
    createdAt: new Date(),
    updatedAt: new Date(),
    valuations: [],
    loanApplications: [],
  };

  const mockValuation: Valuation = {
    id: 'valuation-123',
    vehicleId: 'vehicle-123',
    estimatedValue: 25000,
    valuationSource: 'Internal Valuation Model',
    additionalData: {},
    currency: 'USD',
    createdAt: new Date(),
    vehicle: mockVehicle,
  };

  const mockLoanApplication: LoanApplication = {
    id: 'loan-123',
    vehicleId: 'vehicle-123',
    applicantName: 'John Doe',
    applicantEmail: 'john@example.com',
    applicantPhone: '+1234567890',
    applicantAddress: '123 Main St',
    requestedAmount: 20000,
    loanTerm: 60,
    interestRate: 5.5,
    creditScore: 720,
    monthlyIncome: 5000,
    monthlyExpenses: 1500,
    status: LoanStatus.PENDING,
    isEligible: true,
    eligibilityReason: 'Loan application meets all eligibility criteria',
    eligibilityDetails: {
      checks: {
        vehicleValue: true,
        loanAmount: true,
        loanToValue: true,
        creditScore: true,
        debtToIncome: true,
      },
      criteria: {
        minCreditScore: 600,
        maxLoanToValue: 0.8,
        minVehicleValue: 5000,
        maxLoanAmount: 100000,
      },
      vehicleValue: 25000,
      loanToValueRatio: 0.8,
      debtToIncomeRatio: 0.3,
    },
    createdAt: new Date(),
    updatedAt: new Date(),
    vehicle: mockVehicle,
    offers: [],
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockVehiclesService = {
    findOne: jest.fn(),
  };

  const mockValuationsService = {
    findByVehicle: jest.fn(),
    create: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string, defaultValue?: any) => {
      const config: Record<string, any> = {
        MIN_CREDIT_SCORE: 600,
        MAX_LOAN_TO_VALUE: 0.8,
        MIN_VEHICLE_VALUE: 5000,
        MAX_LOAN_AMOUNT: 100000,
      };
      return config[key] || defaultValue;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LoansService,
        {
          provide: getRepositoryToken(LoanApplication),
          useValue: mockRepository,
        },
        {
          provide: VehiclesService,
          useValue: mockVehiclesService,
        },
        {
          provide: ValuationsService,
          useValue: mockValuationsService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<LoansService>(LoansService);
    repository = module.get<Repository<LoanApplication>>(getRepositoryToken(LoanApplication));
    vehiclesService = module.get<VehiclesService>(VehiclesService);
    valuationsService = module.get<ValuationsService>(ValuationsService);
    configService = module.get<ConfigService>(ConfigService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a loan application successfully', async () => {
      const createDto = {
        vehicleId: 'vehicle-123',
        applicantName: 'John Doe',
        applicantEmail: 'john@example.com',
        applicantPhone: '+1234567890',
        requestedAmount: 20000,
        loanTerm: 60,
        creditScore: 720,
        monthlyIncome: 5000,
        monthlyExpenses: 1500,
      };

      mockVehiclesService.findOne.mockResolvedValue(mockVehicle);
      mockValuationsService.findByVehicle.mockResolvedValue([mockValuation]);
      mockRepository.create.mockReturnValue(mockLoanApplication);
      mockRepository.save.mockResolvedValue(mockLoanApplication);

      const result = await service.create(createDto);

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('isEligible');
      expect(mockVehiclesService.findOne).toHaveBeenCalledWith('vehicle-123');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if vehicle not found', async () => {
      const createDto = {
        vehicleId: 'invalid-id',
        applicantName: 'John Doe',
        applicantEmail: 'john@example.com',
        applicantPhone: '+1234567890',
        requestedAmount: 20000,
        loanTerm: 60,
        creditScore: 720,
      };

      mockVehiclesService.findOne.mockRejectedValue(new NotFoundException());

      await expect(service.create(createDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return an array of loan applications', async () => {
      mockRepository.find.mockResolvedValue([mockLoanApplication]);

      const result = await service.findAll();

      expect(result).toEqual([mockLoanApplication]);
      expect(mockRepository.find).toHaveBeenCalled();
    });

    it('should return paginated loan applications when pagination is provided', async () => {
      const pagination = new PaginationQueryDto();
      pagination.page = 1;
      pagination.limit = 10;
      mockRepository.findAndCount.mockResolvedValue([[mockLoanApplication], 1]);

      const result = await service.findAll(pagination);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect(mockRepository.findAndCount).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a loan application by ID', async () => {
      mockRepository.findOne.mockResolvedValue(mockLoanApplication);

      const result = await service.findOne('loan-123');

      expect(result).toEqual(mockLoanApplication);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'loan-123' },
        relations: ['vehicle', 'offers'],
      });
    });

    it('should throw NotFoundException if loan application not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should update loan application status', async () => {
      const updateDto = { status: LoanStatus.APPROVED, reason: 'Approved by system' };
      mockRepository.findOne.mockResolvedValue(mockLoanApplication);
      mockRepository.save.mockResolvedValue({ ...mockLoanApplication, ...updateDto });

      const result = await service.updateStatus('loan-123', updateDto);

      expect(result.status).toBe(LoanStatus.APPROVED);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if loan application not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateStatus('invalid-id', { status: LoanStatus.APPROVED }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByStatus', () => {
    it('should return loan applications by status', async () => {
      mockRepository.find.mockResolvedValue([mockLoanApplication]);

      const result = await service.findByStatus(LoanStatus.PENDING);

      expect(result).toEqual([mockLoanApplication]);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: LoanStatus.PENDING },
        relations: ['vehicle', 'offers'],
        order: { createdAt: 'DESC' },
      });
    });

    it('should return paginated loan applications by status', async () => {
      const pagination = new PaginationQueryDto();
      pagination.page = 1;
      pagination.limit = 10;
      mockRepository.findAndCount.mockResolvedValue([[mockLoanApplication], 1]);

      const result = await service.findByStatus(LoanStatus.PENDING, pagination);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
    });
  });

  describe('findByVehicle', () => {
    it('should return loan applications for a vehicle', async () => {
      mockRepository.find.mockResolvedValue([mockLoanApplication]);

      const result = await service.findByVehicle('vehicle-123');

      expect(result).toEqual([mockLoanApplication]);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { vehicleId: 'vehicle-123' },
        relations: ['vehicle', 'offers'],
        order: { createdAt: 'DESC' },
      });
    });

    it('should return paginated loan applications for a vehicle', async () => {
      const pagination = new PaginationQueryDto();
      pagination.page = 1;
      pagination.limit = 10;
      mockRepository.findAndCount.mockResolvedValue([[mockLoanApplication], 1]);

      const result = await service.findByVehicle('vehicle-123', pagination);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
    });
  });
});

