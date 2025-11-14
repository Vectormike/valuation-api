import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ValuationsController } from './valuations.controller';
import { ValuationsService } from './valuations.service';
import { Valuation } from '../../entities/valuation.entity';
import { Vehicle } from '../../entities/vehicle.entity';
import { VehiclesModule } from '../vehicles/vehicles.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Valuation, Vehicle]),
    VehiclesModule,
  ],
  controllers: [ValuationsController],
  providers: [ValuationsService],
  exports: [ValuationsService],
})
export class ValuationsModule {}

