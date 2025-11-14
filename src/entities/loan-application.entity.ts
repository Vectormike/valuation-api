import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { Vehicle } from './vehicle.entity';
import { Offer } from './offer.entity';

export enum LoanStatus {
  PENDING = 'pending',
  UNDER_REVIEW = 'under_review',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  DISBURSED = 'disbursed',
  CANCELLED = 'cancelled',
}

/**
 * Loan Application Entity
 * Represents a loan application submitted by a customer
 */
@Entity('loan_applications')
export class LoanApplication {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  vehicleId: string;

  @Column()
  applicantName: string;

  @Column()
  applicantEmail: string;

  @Column()
  applicantPhone: string;

  @Column({ nullable: true })
  applicantAddress?: string;

  @Column('decimal', { precision: 10, scale: 2 })
  requestedAmount: number;

  @Column()
  loanTerm: number; // in months

  @Column('decimal', { precision: 5, scale: 2, nullable: true })
  interestRate?: number;

  @Column({ nullable: true })
  creditScore?: number;

  @Column('decimal', { precision: 12, scale: 2, nullable: true })
  monthlyIncome?: number;

  @Column('decimal', { precision: 12, scale: 2, nullable: true })
  monthlyExpenses?: number;

  // Loan Status and Eligibility
  @Column({
    type: 'text',
    default: LoanStatus.PENDING,
  })
  status: LoanStatus;

  @Column({ default: false })
  isEligible: boolean;

  @Column('text', { nullable: true })
  eligibilityReason?: string;

  @Column('simple-json', { nullable: true })
  eligibilityDetails?: any;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Vehicle, (vehicle) => vehicle.loanApplications)
  @JoinColumn({ name: 'vehicleId' })
  vehicle: Vehicle;

  @OneToMany(() => Offer, (offer) => offer.loanApplication)
  offers: Offer[];
}

