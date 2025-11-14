import { Controller, Get, Post, Body, Param, Patch, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { OffersService } from './offers.service';
import { CreateOfferDto } from './dto/create-offer.dto';
import { UpdateOfferStatusDto } from './dto/update-offer-status.dto';
import { OfferStatus } from '../../entities/offer.entity';
import { PaginationUtil } from '../../common/utils/pagination.util';

@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createOfferDto: CreateOfferDto) {
    return this.offersService.create(createOfferDto);
  }

  @Post('auto/:loanApplicationId')
  @HttpCode(HttpStatus.CREATED)
  createAutoOffer(@Param('loanApplicationId') loanApplicationId: string) {
    return this.offersService.createAutoOffer(loanApplicationId);
  }

  @Get()
  findAll(
    @Query('status') status?: OfferStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const pagination = (page !== undefined || limit !== undefined)
      ? PaginationUtil.parseQuery(page, limit)
      : undefined;

    if (status) {
      return this.offersService.findByStatus(status, pagination);
    }
    return this.offersService.findAll(pagination);
  }

  @Get('loan/:loanApplicationId')
  findByLoanApplication(
    @Param('loanApplicationId') loanApplicationId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const pagination = (page !== undefined || limit !== undefined)
      ? PaginationUtil.parseQuery(page, limit)
      : undefined;
    return this.offersService.findByLoanApplication(loanApplicationId, pagination);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.offersService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() updateOfferStatusDto: UpdateOfferStatusDto) {
    return this.offersService.updateStatus(id, updateOfferStatusDto);
  }
}

