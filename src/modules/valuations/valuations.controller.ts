import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { ValuationsService } from './valuations.service';
import { CreateValuationDto } from './dto/create-valuation.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';
import { PaginationUtil } from '../../common/utils/pagination.util';

@Controller('valuations')
export class ValuationsController {
  constructor(private readonly valuationsService: ValuationsService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body() createValuationDto: CreateValuationDto) {
    return this.valuationsService.create(createValuationDto);
  }

  @Get()
  findAll(
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    const pagination = (page !== undefined || limit !== undefined)
      ? PaginationUtil.parseQuery(page, limit)
      : undefined;
    return this.valuationsService.findAll(pagination);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.valuationsService.findOne(id);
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
    return this.valuationsService.findByVehicle(vehicleId, pagination);
  }
}

