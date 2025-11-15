import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { ValuationsService } from './valuations.service';
import { VehiclesService } from '../vehicles/vehicles.service';
import { Valuation } from '../../entities/valuation.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { NotFoundException, BadRequestException } from '@nestjs/common';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import axios from 'axios';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ValuationsService', () => {
  let service: ValuationsService;
  let valuationRepository: Repository<Valuation>;
  let vehicleRepository: Repository<Vehicle>;
  let vehiclesService: VehiclesService;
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

  const mockValuationRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    findAndCount: jest.fn(),
  };

  const mockVehicleRepository = {
    findOne: jest.fn(),
  };

  const mockVehiclesService = {
    findOne: jest.fn(),
    findByVin: jest.fn(),
    create: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn((key: string, defaultValue?: any) => {
      const config: Record<string, any> = {
        RAPIDAPI_KEY: 'test_key',
        RAPIDAPI_HOST: 'test-host.p.rapidapi.com',
      };
      return config[key] || defaultValue;
    }),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ValuationsService,
        {
          provide: getRepositoryToken(Valuation),
          useValue: mockValuationRepository,
        },
        {
          provide: getRepositoryToken(Vehicle),
          useValue: mockVehicleRepository,
        },
        {
          provide: VehiclesService,
          useValue: mockVehiclesService,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<ValuationsService>(ValuationsService);
    valuationRepository = module.get<Repository<Valuation>>(getRepositoryToken(Valuation));
    vehicleRepository = module.get<Repository<Vehicle>>(getRepositoryToken(Vehicle));
    vehiclesService = module.get<VehiclesService>(VehiclesService);
    configService = module.get<ConfigService>(ConfigService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a valuation successfully', async () => {
      const createDto = { vin: '1HGBH41JXMN109186', vehicleId: 'vehicle-123' };
      mockVehiclesService.findOne.mockResolvedValue(mockVehicle);
      mockValuationRepository.find = jest.fn().mockResolvedValue([]);
      mockValuationRepository.create.mockReturnValue(mockValuation);
      mockValuationRepository.save.mockResolvedValue(mockValuation);

      const result = await service.create(createDto);

      expect(result).toEqual(mockValuation);
      expect(mockVehiclesService.findOne).toHaveBeenCalledWith('vehicle-123');
      expect(mockValuationRepository.save).toHaveBeenCalled();
    });

    it('should throw NotFoundException if vehicle not found', async () => {
      const createDto = { vin: '1HGBH41JXMN109186', vehicleId: 'invalid-id' };
      mockVehiclesService.findOne.mockRejectedValue(new NotFoundException());

      await expect(service.create(createDto)).rejects.toThrow(NotFoundException);
    });
  });

  describe('findAll', () => {
    it('should return an array of valuations', async () => {
      mockValuationRepository.find.mockResolvedValue([mockValuation]);

      const result = await service.findAll();

      expect(result).toEqual([mockValuation]);
      expect(mockValuationRepository.find).toHaveBeenCalled();
    });

    it('should return paginated valuations when pagination is provided', async () => {
      const pagination = new PaginationQueryDto();
      pagination.page = 1;
      pagination.limit = 10;
      mockValuationRepository.findAndCount.mockResolvedValue([[mockValuation], 1]);

      const result = await service.findAll(pagination);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
      expect(mockValuationRepository.findAndCount).toHaveBeenCalled();
    });
  });

  describe('findOne', () => {
    it('should return a valuation by ID', async () => {
      mockValuationRepository.findOne.mockResolvedValue(mockValuation);

      const result = await service.findOne('valuation-123');

      expect(result).toEqual(mockValuation);
      expect(mockValuationRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'valuation-123' },
        relations: ['vehicle'],
      });
    });

    it('should throw NotFoundException if valuation not found', async () => {
      mockValuationRepository.findOne.mockResolvedValue(null);

      await expect(service.findOne('invalid-id')).rejects.toThrow(NotFoundException);
    });
  });

  describe('findByVehicle', () => {
    it('should return valuations for a vehicle', async () => {
      mockValuationRepository.find.mockResolvedValue([mockValuation]);

      const result = await service.findByVehicle('vehicle-123');

      expect(result).toEqual([mockValuation]);
      expect(mockValuationRepository.find).toHaveBeenCalledWith({
        where: { vehicleId: 'vehicle-123' },
        relations: ['vehicle'],
        order: { createdAt: 'DESC' },
      });
    });

    it('should return paginated valuations for a vehicle', async () => {
      const pagination = new PaginationQueryDto();
      pagination.page = 1;
      pagination.limit = 10;
      mockValuationRepository.findAndCount.mockResolvedValue([[mockValuation], 1]);

      const result = await service.findByVehicle('vehicle-123', pagination);

      expect(result).toHaveProperty('data');
      expect(result).toHaveProperty('meta');
    });
  });
});

