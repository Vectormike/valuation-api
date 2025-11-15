import { Module, ValidationPipe } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { VehiclesModule } from './modules/vehicles/vehicles.module';
import { ValuationsModule } from './modules/valuations/valuations.module';
import { LoansModule } from './modules/loans/loans.module';
import { OffersModule } from './modules/offers/offers.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';
import { AppController } from './app.controller';
import { Vehicle } from './entities/vehicle.entity';
import { Valuation } from './entities/valuation.entity';
import { LoanApplication } from './entities/loan-application.entity';
import { Offer } from './entities/offer.entity';

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: process.env.DATABASE_PATH || 'autochek.db',
      entities: [Vehicle, Valuation, LoanApplication, Offer],
      synchronize: true,
      logging: process.env.NODE_ENV === 'development' ? ['query', 'error'] : false,
    }),

    VehiclesModule,
    ValuationsModule,
    LoansModule,
    OffersModule,
  ],
  providers: [
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_INTERCEPTOR,
      useClass: LoggingInterceptor,
    },
    {
      provide: APP_PIPE,
      useClass: ValidationPipe,
      useValue: new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: {
          enableImplicitConversion: true,
        },
      }),
    },
  ],
})
export class AppModule {}

