import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { LoanApplication, LoanStatus } from '../../entities/loan-application.entity';
import { CreateLoanApplicationDto } from './dto/create-loan-application.dto';
import { UpdateLoanStatusDto } from './dto/update-loan-status.dto';
import { VehiclesService } from '../vehicles/vehicles.service';
import { ValuationsService } from '../valuations/valuations.service';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';
import { PaginationUtil } from '../../common/utils/pagination.util';

@Injectable()
export class LoansService {
  private readonly logger = new Logger(LoansService.name);

  constructor(
    @InjectRepository(LoanApplication)
    private readonly loanApplicationRepository: Repository<LoanApplication>,
    private readonly vehiclesService: VehiclesService,
    private readonly valuationsService: ValuationsService,
    private readonly configService: ConfigService,
  ) {}

  async create(createLoanApplicationDto: CreateLoanApplicationDto): Promise<LoanApplication> {
    this.logger.log(`Creating loan application for vehicle: ${createLoanApplicationDto.vehicleId}`);

    const vehicle = await this.vehiclesService.findOne(createLoanApplicationDto.vehicleId);

    const valuations = await this.valuationsService.findByVehicle(vehicle.id);
    let latestValuation;

    const valuationsArray = Array.isArray(valuations) ? valuations : valuations.data;

    if (valuationsArray.length === 0) {
      this.logger.log('No existing valuation found, creating new one');
      latestValuation = await this.valuationsService.create({ vin: vehicle.vin });
    } else {
      latestValuation = valuationsArray[0];
    }

    const loanApplication = this.loanApplicationRepository.create(createLoanApplicationDto);
    loanApplication.status = LoanStatus.PENDING;

    const eligibilityResult = await this.checkEligibility(
      createLoanApplicationDto,
      latestValuation.estimatedValue,
    );

    loanApplication.isEligible = eligibilityResult.isEligible;
    loanApplication.eligibilityReason = eligibilityResult.reason;
    loanApplication.eligibilityDetails = eligibilityResult.details;

    if (eligibilityResult.isEligible) {
      loanApplication.status = LoanStatus.UNDER_REVIEW;
      loanApplication.interestRate = this.calculateInterestRate(createLoanApplicationDto.creditScore);
    } else {
      loanApplication.status = LoanStatus.REJECTED;
    }

    const savedLoanApplication = await this.loanApplicationRepository.save(loanApplication);
    this.logger.log(`Loan application created with ID: ${savedLoanApplication.id}, Eligible: ${eligibilityResult.isEligible}`);

    return savedLoanApplication;
  }

  async findAll(paginationQuery?: PaginationQueryDto): Promise<LoanApplication[] | PaginatedResponseDto<LoanApplication>> {
    this.logger.log('Fetching all loan applications');

    if (paginationQuery) {
      const [data, total] = await this.loanApplicationRepository.findAndCount({
        relations: ['vehicle', 'offers'],
        order: { createdAt: 'DESC' },
        ...PaginationUtil.getPaginationOptions(paginationQuery),
      });

      this.logger.log(`Found ${total} loan applications, returning page ${paginationQuery.page}`);
      return PaginationUtil.createPaginatedResponse(data, total, paginationQuery);
    }

    return this.loanApplicationRepository.find({
      relations: ['vehicle', 'offers'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<LoanApplication> {
    this.logger.log(`Fetching loan application with ID: ${id}`);
    const loanApplication = await this.loanApplicationRepository.findOne({
      where: { id },
      relations: ['vehicle', 'offers'],
    });

    if (!loanApplication) {
      throw new NotFoundException(`Loan application with ID ${id} not found`);
    }

    return loanApplication;
  }

  async updateStatus(id: string, updateLoanStatusDto: UpdateLoanStatusDto): Promise<LoanApplication> {
    this.logger.log(`Updating loan application status: ${id} to ${updateLoanStatusDto.status}`);
    const loanApplication = await this.findOne(id);

    loanApplication.status = updateLoanStatusDto.status;

    if (updateLoanStatusDto.reason) {
      loanApplication.eligibilityReason = updateLoanStatusDto.reason;
    }

    const updatedLoanApplication = await this.loanApplicationRepository.save(loanApplication);
    this.logger.log(`Loan application status updated: ${id}`);

    return updatedLoanApplication;
  }

  private async checkEligibility(
    loanApplicationDto: CreateLoanApplicationDto,
    vehicleValue: number,
  ): Promise<{ isEligible: boolean; reason: string; details: any }> {
    this.logger.log('Checking loan eligibility');

    const criteria = {
      minCreditScore: this.configService.get<number>('MIN_CREDIT_SCORE', 600),
      maxLoanToValue: this.configService.get<number>('MAX_LOAN_TO_VALUE', 0.8),
      minVehicleValue: this.configService.get<number>('MIN_VEHICLE_VALUE', 5000),
      maxLoanAmount: this.configService.get<number>('MAX_LOAN_AMOUNT', 100000),
    };

    const checks: any = {
      vehicleValue: vehicleValue >= criteria.minVehicleValue,
      loanAmount: loanApplicationDto.requestedAmount <= criteria.maxLoanAmount,
      loanToValue: loanApplicationDto.requestedAmount <= vehicleValue * criteria.maxLoanToValue,
      creditScore: true,
      debtToIncome: true,
    };

    if (loanApplicationDto.creditScore !== undefined) {
      checks.creditScore = loanApplicationDto.creditScore >= criteria.minCreditScore;
    }

    let debtToIncomeRatio: number | undefined;
    if (loanApplicationDto.monthlyIncome && loanApplicationDto.monthlyExpenses) {
      const monthlyPayment = this.calculateMonthlyPayment(
        loanApplicationDto.requestedAmount,
        this.calculateInterestRate(loanApplicationDto.creditScore),
        loanApplicationDto.loanTerm,
      );

      const totalMonthlyDebt = loanApplicationDto.monthlyExpenses + monthlyPayment;
      debtToIncomeRatio = totalMonthlyDebt / loanApplicationDto.monthlyIncome;
      checks.debtToIncome = debtToIncomeRatio <= 0.43;
    }

    const isEligible = Object.values(checks).every(check => check === true);

    let reason = '';
    if (!isEligible) {
      const failedChecks = Object.entries(checks)
        .filter(([key, value]) => value === false)
        .map(([key]) => key);
      reason = `Loan application does not meet eligibility criteria: ${failedChecks.join(', ')}`;
    } else {
      reason = 'Loan application meets all eligibility criteria';
    }

    return {
      isEligible,
      reason,
      details: {
        checks,
        criteria,
        vehicleValue,
        loanToValueRatio: loanApplicationDto.requestedAmount / vehicleValue,
        debtToIncomeRatio,
      },
    };
  }

  private calculateInterestRate(creditScore?: number): number {
    if (!creditScore) {
      return 12.0;
    }

    // Interest rate tiers based on credit score
    if (creditScore >= 750) return 5.5;
    if (creditScore >= 700) return 7.0;
    if (creditScore >= 650) return 9.0;
    if (creditScore >= 600) return 12.0;
    return 15.0;
  }

  private calculateMonthlyPayment(principal: number, annualRate: number, termMonths: number): number {
    const monthlyRate = annualRate / 100 / 12;
    if (monthlyRate === 0) return principal / termMonths;

    const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
      (Math.pow(1 + monthlyRate, termMonths) - 1);

    return monthlyPayment;
  }

  async findByStatus(status: LoanStatus, paginationQuery?: PaginationQueryDto): Promise<LoanApplication[] | PaginatedResponseDto<LoanApplication>> {
    this.logger.log(`Fetching loan applications with status: ${status}`);

    if (paginationQuery) {
      const [data, total] = await this.loanApplicationRepository.findAndCount({
        where: { status },
        relations: ['vehicle', 'offers'],
        order: { createdAt: 'DESC' },
        ...PaginationUtil.getPaginationOptions(paginationQuery),
      });

      this.logger.log(`Found ${total} loan applications with status ${status}, returning page ${paginationQuery.page}`);
      return PaginationUtil.createPaginatedResponse(data, total, paginationQuery);
    }

    return this.loanApplicationRepository.find({
      where: { status },
      relations: ['vehicle', 'offers'],
      order: { createdAt: 'DESC' },
    });
  }

  async findByVehicle(vehicleId: string, paginationQuery?: PaginationQueryDto): Promise<LoanApplication[] | PaginatedResponseDto<LoanApplication>> {
    this.logger.log(`Fetching loan applications for vehicle: ${vehicleId}`);

    if (paginationQuery) {
      const [data, total] = await this.loanApplicationRepository.findAndCount({
        where: { vehicleId },
        relations: ['vehicle', 'offers'],
        order: { createdAt: 'DESC' },
        ...PaginationUtil.getPaginationOptions(paginationQuery),
      });

      this.logger.log(`Found ${total} loan applications for vehicle ${vehicleId}, returning page ${paginationQuery.page}`);
      return PaginationUtil.createPaginatedResponse(data, total, paginationQuery);
    }

    return this.loanApplicationRepository.find({
      where: { vehicleId },
      relations: ['vehicle', 'offers'],
      order: { createdAt: 'DESC' },
    });
  }
}

