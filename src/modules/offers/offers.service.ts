import { Injectable, NotFoundException, Logger, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Offer, OfferStatus } from '../../entities/offer.entity';
import { CreateOfferDto } from './dto/create-offer.dto';
import { UpdateOfferStatusDto } from './dto/update-offer-status.dto';
import { LoansService } from '../loans/loans.service';
import { LoanStatus } from '../../entities/loan-application.entity';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PaginatedResponseDto } from '../../common/dto/paginated-response.dto';
import { PaginationUtil } from '../../common/utils/pagination.util';

@Injectable()
export class OffersService {
  private readonly logger = new Logger(OffersService.name);

  constructor(
    @InjectRepository(Offer)
    private readonly offerRepository: Repository<Offer>,
    private readonly loansService: LoansService,
  ) {}

  async create(createOfferDto: CreateOfferDto): Promise<Offer> {
    this.logger.log(`Creating offer for loan application: ${createOfferDto.loanApplicationId}`);

    const loanApplication = await this.loansService.findOne(createOfferDto.loanApplicationId);

    if (!loanApplication.isEligible) {
      throw new BadRequestException('Cannot create offer for ineligible loan application');
    }

    if (loanApplication.status === LoanStatus.REJECTED || loanApplication.status === LoanStatus.CANCELLED) {
      throw new BadRequestException(`Cannot create offer for loan application with status: ${loanApplication.status}`);
    }

    const offer = this.offerRepository.create(createOfferDto);
    offer.status = OfferStatus.ACTIVE;

    if (!offer.expiresAt) {
      const expirationDate = new Date();
      expirationDate.setDate(expirationDate.getDate() + 30);
      offer.expiresAt = expirationDate;
    }

    const savedOffer = await this.offerRepository.save(offer);
    this.logger.log(`Offer created with ID: ${savedOffer.id}`);

    return savedOffer;
  }

  async createAutoOffer(loanApplicationId: string): Promise<Offer> {
    this.logger.log(`Creating automatic offer for loan application: ${loanApplicationId}`);

    const loanApplication = await this.loansService.findOne(loanApplicationId);

    if (!loanApplication.isEligible) {
      throw new BadRequestException('Cannot create offer for ineligible loan application');
    }

    const offeredAmount = loanApplication.requestedAmount;
    const interestRate = loanApplication.interestRate || 10.0;
    const loanTerm = loanApplication.loanTerm;

    const monthlyPayment = this.calculateMonthlyPayment(offeredAmount, interestRate, loanTerm);

    const vehicleValuations = loanApplication.vehicle?.valuations;
    const downPayment = vehicleValuations && vehicleValuations.length > 0
      ? vehicleValuations[0].estimatedValue * 0.1
      : offeredAmount * 0.1;

    const createOfferDto: CreateOfferDto = {
      loanApplicationId,
      offeredAmount,
      interestRate,
      loanTerm,
      monthlyPayment,
      downPayment,
      terms: 'Standard loan terms apply. Subject to final approval and verification.',
    };

    return this.create(createOfferDto);
  }

  async findAll(paginationQuery?: PaginationQueryDto): Promise<Offer[] | PaginatedResponseDto<Offer>> {
    this.logger.log('Fetching all offers');

    if (paginationQuery) {
      const [data, total] = await this.offerRepository.findAndCount({
        relations: ['loanApplication', 'loanApplication.vehicle'],
        order: { createdAt: 'DESC' },
        ...PaginationUtil.getPaginationOptions(paginationQuery),
      });

      this.logger.log(`Found ${total} offers, returning page ${paginationQuery.page}`);
      return PaginationUtil.createPaginatedResponse(data, total, paginationQuery);
    }

    return this.offerRepository.find({
      relations: ['loanApplication', 'loanApplication.vehicle'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Offer> {
    this.logger.log(`Fetching offer with ID: ${id}`);
    const offer = await this.offerRepository.findOne({
      where: { id },
      relations: ['loanApplication', 'loanApplication.vehicle'],
    });

    if (!offer) {
      throw new NotFoundException(`Offer with ID ${id} not found`);
    }

    return offer;
  }

  async findByLoanApplication(loanApplicationId: string, paginationQuery?: PaginationQueryDto): Promise<Offer[] | PaginatedResponseDto<Offer>> {
    this.logger.log(`Fetching offers for loan application: ${loanApplicationId}`);

    if (paginationQuery) {
      const [data, total] = await this.offerRepository.findAndCount({
        where: { loanApplicationId },
        relations: ['loanApplication', 'loanApplication.vehicle'],
        order: { createdAt: 'DESC' },
        ...PaginationUtil.getPaginationOptions(paginationQuery),
      });

      this.logger.log(`Found ${total} offers for loan application ${loanApplicationId}, returning page ${paginationQuery.page}`);
      return PaginationUtil.createPaginatedResponse(data, total, paginationQuery);
    }

    return this.offerRepository.find({
      where: { loanApplicationId },
      relations: ['loanApplication', 'loanApplication.vehicle'],
      order: { createdAt: 'DESC' },
    });
  }

  async updateStatus(id: string, updateOfferStatusDto: UpdateOfferStatusDto): Promise<Offer> {
    this.logger.log(`Updating offer status: ${id} to ${updateOfferStatusDto.status}`);
    const offer = await this.findOne(id);

    offer.status = updateOfferStatusDto.status;

    if (updateOfferStatusDto.status === OfferStatus.ACCEPTED) {
      await this.loansService.updateStatus(offer.loanApplicationId, {
        status: LoanStatus.APPROVED,
        reason: 'Offer accepted',
      });
    }

    const updatedOffer = await this.offerRepository.save(offer);
    this.logger.log(`Offer status updated: ${id}`);

    return updatedOffer;
  }

  async findByStatus(status: OfferStatus, paginationQuery?: PaginationQueryDto): Promise<Offer[] | PaginatedResponseDto<Offer>> {
    this.logger.log(`Fetching offers with status: ${status}`);

    if (paginationQuery) {
      const [data, total] = await this.offerRepository.findAndCount({
        where: { status },
        relations: ['loanApplication', 'loanApplication.vehicle'],
        order: { createdAt: 'DESC' },
        ...PaginationUtil.getPaginationOptions(paginationQuery),
      });

      this.logger.log(`Found ${total} offers with status ${status}, returning page ${paginationQuery.page}`);
      return PaginationUtil.createPaginatedResponse(data, total, paginationQuery);
    }

    return this.offerRepository.find({
      where: { status },
      relations: ['loanApplication', 'loanApplication.vehicle'],
      order: { createdAt: 'DESC' },
    });
  }

  private calculateMonthlyPayment(principal: number, annualRate: number, termMonths: number): number {
    const monthlyRate = annualRate / 100 / 12;
    if (monthlyRate === 0) return principal / termMonths;

    const monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, termMonths)) /
      (Math.pow(1 + monthlyRate, termMonths) - 1);

    return Math.round(monthlyPayment * 100) / 100;
  }
}

