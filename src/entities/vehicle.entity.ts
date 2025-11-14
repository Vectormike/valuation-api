import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { Valuation } from './valuation.entity';
import { LoanApplication } from './loan-application.entity';

/**
 * Vehicle Entity
 * Represents a vehicle in the system with all its identifying information
 */
@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  vin: string; // Vehicle Identification Number

  @Column()
  make: string;

  @Column()
  model: string;

  @Column()
  year: number;

  @Column()
  mileage: number;

  @Column({ nullable: true })
  color?: string;

  @Column({ nullable: true })
  fuelType?: string;

  @Column({ nullable: true })
  transmission?: string;

  @Column({ nullable: true })
  bodyType?: string;

  @Column({ nullable: true })
  engineSize?: string;

  @Column('text', { nullable: true })
  description?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Valuation, (valuation) => valuation.vehicle)
  valuations: Valuation[];

  @OneToMany(() => LoanApplication, (loanApplication) => loanApplication.vehicle)
  loanApplications: LoanApplication[];
}

