import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoansController } from './loans.controller';
import { LoansService } from './loans.service';
import { LoanApplication } from '../../entities/loan-application.entity';
import { VehiclesModule } from '../vehicles/vehicles.module';
import { ValuationsModule } from '../valuations/valuations.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([LoanApplication]),
    VehiclesModule,
    ValuationsModule,
  ],
  controllers: [LoansController],
  providers: [LoansService],
  exports: [LoansService],
})
export class LoansModule {}

