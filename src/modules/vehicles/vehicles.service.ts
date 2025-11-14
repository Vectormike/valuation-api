import { Injectable, NotFoundException, ConflictException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Vehicle } from '../../entities/vehicle.entity';
import { CreateVehicleDto } from './dto/create-vehicle.dto';
import { UpdateVehicleDto } from './dto/update-vehicle.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';
import { PaginationUtil } from '../../common/utils/pagination.util';

@Injectable()
export class VehiclesService {
  private readonly logger = new Logger(VehiclesService.name);

  constructor(
    @InjectRepository(Vehicle)
    private readonly vehicleRepository: Repository<Vehicle>,
  ) {}

  async create(createVehicleDto: CreateVehicleDto): Promise<Vehicle> {
    this.logger.log(`Creating vehicle with VIN: ${createVehicleDto.vin}`);

    const existingVehicle = await this.vehicleRepository.findOne({
      where: { vin: createVehicleDto.vin },
    });

    if (existingVehicle) {
      throw new ConflictException(`Vehicle with VIN ${createVehicleDto.vin} already exists`);
    }

    const vehicle = this.vehicleRepository.create(createVehicleDto);
    const savedVehicle = await this.vehicleRepository.save(vehicle);

    this.logger.log(`Vehicle created with ID: ${savedVehicle.id}`);
    return savedVehicle;
  }

  async findAll(paginationQuery?: PaginationQueryDto): Promise<Vehicle[] | PaginatedResponseDto<Vehicle>> {
    this.logger.log('Fetching all vehicles');

    if (paginationQuery) {
      const [data, total] = await this.vehicleRepository.findAndCount({
        order: { createdAt: 'DESC' },
        ...PaginationUtil.getPaginationOptions(paginationQuery),
      });

      this.logger.log(`Found ${total} vehicles, returning page ${paginationQuery.page}`);
      return PaginationUtil.createPaginatedResponse(data, total, paginationQuery);
    }

    return this.vehicleRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Vehicle> {
    this.logger.log(`Fetching vehicle with ID: ${id}`);
    const vehicle = await this.vehicleRepository.findOne({
      where: { id },
      relations: ['valuations', 'loanApplications'],
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with ID ${id} not found`);
    }

    return vehicle;
  }

  async findByVin(vin: string): Promise<Vehicle> {
    this.logger.log(`Fetching vehicle with VIN: ${vin}`);
    const vehicle = await this.vehicleRepository.findOne({
      where: { vin },
      relations: ['valuations', 'loanApplications'],
    });

    if (!vehicle) {
      throw new NotFoundException(`Vehicle with VIN ${vin} not found`);
    }

    return vehicle;
  }

  async update(id: string, updateVehicleDto: UpdateVehicleDto): Promise<Vehicle> {
    this.logger.log(`Updating vehicle with ID: ${id}`);
    const vehicle = await this.findOne(id);

    Object.assign(vehicle, updateVehicleDto);
    const updatedVehicle = await this.vehicleRepository.save(vehicle);

    this.logger.log(`Vehicle updated: ${id}`);
    return updatedVehicle;
  }

  async remove(id: string): Promise<void> {
    this.logger.log(`Deleting vehicle with ID: ${id}`);
    const vehicle = await this.findOne(id);
    await this.vehicleRepository.remove(vehicle);
    this.logger.log(`Vehicle deleted: ${id}`);
  }
}

