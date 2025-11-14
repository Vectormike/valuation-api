import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { LoanApplication } from './loan-application.entity';

export enum OfferStatus {
  ACTIVE = 'active',
  ACCEPTED = 'accepted',
  REJECTED = 'rejected',
  EXPIRED = 'expired',
}

/**
 * Offer Entity
 * Represents a loan offer made to an applicant
 */
@Entity('offers')
export class Offer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  loanApplicationId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  offeredAmount: number;

  @Column('decimal', { precision: 5, scale: 2 })
  interestRate: number;

  @Column()
  loanTerm: number; // in months

  @Column('decimal', { precision: 10, scale: 2 })
  monthlyPayment: number;

  @Column('decimal', { precision: 10, scale: 2, nullable: true })
  downPayment?: number;

  @Column({
    type: 'text',
    default: OfferStatus.ACTIVE,
  })
  status: OfferStatus;

  @Column({ type: 'date', nullable: true })
  expiresAt?: Date;

  @Column('text', { nullable: true })
  terms?: string;

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => LoanApplication, (loanApplication) => loanApplication.offers)
  @JoinColumn({ name: 'loanApplicationId' })
  loanApplication: LoanApplication;
}

