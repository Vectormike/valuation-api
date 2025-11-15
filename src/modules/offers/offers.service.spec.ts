import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OffersService } from './offers.service';
import { LoansService } from '../loans/loans.service';
import { Offer, OfferStatus } from '../../entities/offer.entity';
import { LoanApplication, LoanStatus } from '../../entities/loan-application.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { Valuation } from '../../entities/valuation.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

describe('OffersService', () => {
  let service: OffersService;
  let repository: Repository<Offer>;
  let loansService: LoansService;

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
    status: LoanStatus.UNDER_REVIEW,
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
    vehicle: { ...mockVehicle, valuations: [mockValuation] },
    offers: [],
  };

  const mockOffer: Offer = {
    id: 'offer-123',
    loanApplicationId: 'loan-123',
    offeredAmount: 20000,
    interestRate: 5.5,
    loanTerm: 60,
    monthlyPayment: 381.44,
    downPayment: 2500,
    status: OfferStatus.ACTIVE,
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    terms: 'Standard loan terms apply',
    createdAt: new Date(),
    loanApplication: mockLoanApplication,
  };

  const mockRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockLoansService = {
    findOne: jest.fn(),
    updateStatus: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        OffersService,
        {
          provide: getRepositoryToken(Offer),
          useValue: mockRepository,
        },
        {
          provide: LoansService,
          useValue: mockLoansService,
        },
      ],
    }).compile();

    service = module.get<OffersService>(OffersService);
    repository = module.get<Repository<Offer>>(getRepositoryToken(Offer));
    loansService = module.get<LoansService>(LoansService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create an offer successfully', async () => {
      const createDto = {
        loanApplicationId: 'loan-123',
        offeredAmount: 20000,
        interestRate: 5.5,
        loanTerm: 60,
        monthlyPayment: 381.44,
        downPayment: 2500,
        terms: 'Standard loan terms apply',
      };

      mockLoansService.findOne.mockResolvedValue(mockLoanApplication);
      mockRepository.create.mockReturnValue(mockOffer);
      mockRepository.save.mockResolvedValue(mockOffer);

      const result = await service.create(createDto);

      expect(result).toEqual(mockOffer);
      expect(mockLoansService.findOne).toHaveBeenCalledWith('loan-123');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if loan application not found', async () => {
      const createDto = {
        loanApplicationId: 'invalid-id',
        offeredAmount: 20000,
        interestRate: 5.5,
        loanTerm: 60,
        monthlyPayment: 381.44,
      };

      mockLoansService.findOne.mockRejectedValue(new NotFoundException());

      await expect(service.create(createDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('createAutoOffer', () => {
    it('should create an auto offer successfully', async () => {
      mockLoansService.findOne.mockResolvedValue(mockLoanApplication);
      mockRepository.create.mockReturnValue(mockOffer);
      mockRepository.save.mockResolvedValue(mockOffer);

      const result = await service.createAutoOffer('loan-123');

      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('offeredAmount');
      expect(result).toHaveProperty('interestRate');
      expect(result).toHaveProperty('monthlyPayment');
      expect(mockLoansService.findOne).toHaveBeenCalledWith('loan-123');
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should throw BadRequestException if loan is not eligible', async () => {
      const ineligibleLoan = { ...mockLoanApplication, isEligible: false };
      mockLoansService.findOne.mockResolvedValue(ineligibleLoan);

      await expect(service.createAutoOffer('loan-123')).rejects.toThrow(BadRequestException);
    });

    it('should throw NotFoundException if loan application not found', async () => {
      mockLoansService.findOne.mockRejectedValue(new NotFoundException());

      await expect(service.createAutoOffer('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return an array of offers', async () => {
      mockRepository.find.mockResolvedValue([mockOffer]);

      const result = await service.findAll();

      expect(result).toEqual([mockOffer]);
      expect(mockRepository.find).toHaveBeenCalled();
    });

    it('should return paginated offers when pagination is provided', async () => {
      const pagination = new PaginationQueryDto();
      pagination.page = 1;
      pagination.limit = 10;
      mockRepository.findAndCount.mockResolvedValue([[mockOffer], 1]);

      const result = await service.findAll(pagination);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect(mockRepository.findAndCount).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return an offer by ID', async () => {
      mockRepository.findOne.mockResolvedValue(mockOffer);

      const result = await service.findOne('offer-123');

      expect(result).toEqual(mockOffer);
      expect(mockRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'offer-123' },
        relations: ['loanApplication', 'loanApplication.vehicle'],
      });
    });

    it('should throw NotFoundException if offer not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('updateStatus', () => {
    it('should update offer status', async () => {
      const updateDto = { status: OfferStatus.ACCEPTED };
      mockRepository.findOne.mockResolvedValue(mockOffer);
      mockRepository.save.mockResolvedValue({ ...mockOffer, ...updateDto });

      const result = await service.updateStatus('offer-123', updateDto);

      expect(result.status).toBe(OfferStatus.ACCEPTED);
      expect(mockRepository.save).toHaveBeenCalled();
    });

    it('should update loan status to approved when offer is accepted', async () => {
      const updateDto = { status: OfferStatus.ACCEPTED };
      mockRepository.findOne.mockResolvedValue(mockOffer);
      mockRepository.save.mockResolvedValue({ ...mockOffer, ...updateDto });

      await service.updateStatus('offer-123', updateDto);

      expect(mockLoansService.updateStatus).toHaveBeenCalledWith('loan-123', {
        status: LoanStatus.APPROVED,
        reason: 'Offer accepted',
      });
    });

    it('should throw NotFoundException if offer not found', async () => {
      mockRepository.findOne.mockResolvedValue(null);

      await expect(
        service.updateStatus('invalid-id', { status: OfferStatus.ACCEPTED }),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByStatus', () => {
    it('should return offers by status', async () => {
      mockRepository.find.mockResolvedValue([mockOffer]);

      const result = await service.findByStatus(OfferStatus.ACTIVE);

      expect(result).toEqual([mockOffer]);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { status: OfferStatus.ACTIVE },
        relations: ['loanApplication', 'loanApplication.vehicle'],
        order: { createdAt: 'DESC' },
      });
    });

    it('should return paginated offers by status', async () => {
      const pagination = new PaginationQueryDto();
      pagination.page = 1;
      pagination.limit = 10;
      mockRepository.findAndCount.mockResolvedValue([[mockOffer], 1]);

      const result = await service.findByStatus(OfferStatus.ACTIVE, pagination);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
    });
  });

  describe('findByLoanApplication', () => {
    it('should return offers for a loan application', async () => {
      mockRepository.find.mockResolvedValue([mockOffer]);

      const result = await service.findByLoanApplication('loan-123');

      expect(result).toEqual([mockOffer]);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { loanApplicationId: 'loan-123' },
        relations: ['loanApplication', 'loanApplication.vehicle'],
        order: { createdAt: 'DESC' },
      });
    });

    it('should return paginated offers for a loan application', async () => {
      const pagination = new PaginationQueryDto();
      pagination.page = 1;
      pagination.limit = 10;
      mockRepository.findAndCount.mockResolvedValue([[mockOffer], 1]);

      const result = await service.findByLoanApplication('loan-123', pagination);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
    });
  });
});

