import { NestFactory } from '@nestjs/core';
import { Logger } from '@nestjs/common';
import { AppModule } from '../app.module';
import { VehiclesService } from '../modules/vehicles/vehicles.service';
import { ValuationsService } from '../modules/valuations/valuations.service';
import { LoansService } from '../modules/loans/loans.service';
import { OffersService } from '../modules/offers/offers.service';

async function seed() {
  const logger = new Logger('DatabaseSeed');
  logger.log('Starting database seeding...');

  const app = await NestFactory.createApplicationContext(AppModule, {
    logger: ['error', 'warn'],
  });

  try {
    const vehiclesService = app.get(VehiclesService);
    const valuationsService = app.get(ValuationsService);
    const loansService = app.get(LoansService);
    const offersService = app.get(OffersService);

    logger.log('Seeding vehicles...');
    const vehicles = [
      {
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
        description: 'Well-maintained Toyota Camry with low mileage',
      },
      {
        vin: '5FNRL6H76LB001234',
        make: 'Honda',
        model: 'Accord',
        year: 2019,
        mileage: 35000,
        color: 'Black',
        fuelType: 'Gasoline',
        transmission: 'Automatic',
        bodyType: 'Sedan',
        engineSize: '2.0L',
        description: 'Reliable Honda Accord in excellent condition',
      },
      {
        vin: '1FTFW1ET5DFC10314',
        make: 'Ford',
        model: 'F-150',
        year: 2021,
        mileage: 15000,
        color: 'Blue',
        fuelType: 'Gasoline',
        transmission: 'Automatic',
        bodyType: 'Truck',
        engineSize: '3.5L',
        description: 'Powerful Ford F-150 pickup truck',
      },
      {
        vin: 'WBAPH7G51BNM12345',
        make: 'BMW',
        model: '3 Series',
        year: 2018,
        mileage: 45000,
        color: 'White',
        fuelType: 'Gasoline',
        transmission: 'Automatic',
        bodyType: 'Sedan',
        engineSize: '2.0L',
        description: 'Luxury BMW 3 Series with premium features',
      },
      {
        vin: 'WDDWJ8EB1KF776543',
        make: 'Mercedes-Benz',
        model: 'C-Class',
        year: 2019,
        mileage: 30000,
        color: 'Black',
        fuelType: 'Gasoline',
        transmission: 'Automatic',
        bodyType: 'Sedan',
        engineSize: '2.0L',
        description: 'Elegant Mercedes-Benz C-Class',
      },
    ];

    const createdVehicles = [];
    for (const vehicleData of vehicles) {
      try {
        const vehicle = await vehiclesService.create(vehicleData);
        createdVehicles.push(vehicle);
        logger.log(`Created vehicle: ${vehicle.make} ${vehicle.model} (${vehicle.vin})`);
      } catch (error) {
        logger.warn(`Failed to create vehicle: ${error.message}`);
      }
    }

    logger.log('Seeding valuations...');
    for (const vehicle of createdVehicles) {
      try {
        const valuation = await valuationsService.create({
          vin: vehicle.vin,
          vehicleId: vehicle.id,
        });
        logger.log(`Created valuation for ${vehicle.make} ${vehicle.model}: $${valuation.estimatedValue}`);
      } catch (error) {
        logger.warn(`Failed to create valuation: ${error.message}`);
      }
    }

    logger.log('Seeding loan applications...');
    const loanApplications = [
      {
        vehicleId: createdVehicles[0]?.id,
        applicantName: 'John Doe',
        applicantEmail: 'john.doe@example.com',
        applicantPhone: '+1234567890',
        applicantAddress: '123 Main St, City, State 12345',
        requestedAmount: 20000,
        loanTerm: 60,
        creditScore: 720,
        monthlyIncome: 5000,
        monthlyExpenses: 2000,
      },
      {
        vehicleId: createdVehicles[1]?.id,
        applicantName: 'Jane Smith',
        applicantEmail: 'jane.smith@example.com',
        applicantPhone: '+1234567891',
        applicantAddress: '456 Oak Ave, City, State 12345',
        requestedAmount: 18000,
        loanTerm: 48,
        creditScore: 680,
        monthlyIncome: 4500,
        monthlyExpenses: 1800,
      },
      {
        vehicleId: createdVehicles[2]?.id,
        applicantName: 'Robert Johnson',
        applicantEmail: 'robert.johnson@example.com',
        applicantPhone: '+1234567892',
        applicantAddress: '789 Pine Rd, City, State 12345',
        requestedAmount: 25000,
        loanTerm: 72,
        creditScore: 650,
        monthlyIncome: 6000,
        monthlyExpenses: 2500,
      },
      {
        vehicleId: createdVehicles[3]?.id,
        applicantName: 'Emily Davis',
        applicantEmail: 'emily.davis@example.com',
        applicantPhone: '+1234567893',
        applicantAddress: '321 Elm St, City, State 12345',
        requestedAmount: 30000,
        loanTerm: 60,
        creditScore: 750,
        monthlyIncome: 7000,
        monthlyExpenses: 2200,
      },
    ];

    const createdLoanApplications = [];
    for (const loanData of loanApplications) {
      if (loanData.vehicleId) {
        try {
          const loanApplication = await loansService.create(loanData);
          createdLoanApplications.push(loanApplication);
          logger.log(`Created loan application for ${loanData.applicantName}: ${loanApplication.status} (Eligible: ${loanApplication.isEligible})`);
        } catch (error) {
          logger.warn(`Failed to create loan application: ${error.message}`);
        }
      }
    }

    logger.log('Seeding offers...');
    for (const loanApplication of createdLoanApplications) {
      if (loanApplication.isEligible) {
        try {
          const offer = await offersService.createAutoOffer(loanApplication.id);
          logger.log(`Created offer for loan application ${loanApplication.id}: $${offer.offeredAmount} at ${offer.interestRate}%`);
        } catch (error) {
          logger.warn(`Failed to create offer: ${error.message}`);
        }
      }
    }

    logger.log('Database seeding completed successfully!');
    logger.log(`Created: ${createdVehicles.length} vehicles, ${createdLoanApplications.length} loan applications`);

  } catch (error) {
    logger.error('Database seeding failed:', error);
  } finally {
    await app.close();
  }
}

seed();

