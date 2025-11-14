import { Controller, Get, Post, Body, Param, Patch, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { LoansService } from './loans.service';
import { CreateLoanApplicationDto } from './dto/create-loan-application.dto';
import { UpdateLoanStatusDto } from './dto/update-loan-status.dto';
import { LoanStatus } from '../../entities/loan-application.entity';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PaginationUtil } from '../../common/utils/pagination.util';

@Controller('loans')
export class LoansController {
  constructor(private readonly loansService: LoansService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createLoanApplicationDto: CreateLoanApplicationDto) {
    return this.loansService.create(createLoanApplicationDto);
  }

  @Get()
  findAll(
    @Query('status') status?: LoanStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const pagination = (page !== undefined || limit !== undefined)
      ? PaginationUtil.parseQuery(page, limit)
      : undefined;

    if (status) {
      return this.loansService.findByStatus(status, pagination);
    }
    return this.loansService.findAll(pagination);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.loansService.findOne(id);
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() updateLoanStatusDto: UpdateLoanStatusDto) {
    return this.loansService.updateStatus(id, updateLoanStatusDto);
  }

  @Get('vehicle/:vehicleId')
  findByVehicle(
    @Param('vehicleId') vehicleId: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const pagination = (page !== undefined || limit !== undefined)
      ? PaginationUtil.parseQuery(page, limit)
      : undefined;
    return this.loansService.findByVehicle(vehicleId, pagination);
  }
}

