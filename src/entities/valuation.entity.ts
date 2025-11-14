import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Vehicle } from './vehicle.entity';

/**
 * Valuation Entity
 * Stores vehicle valuation information from external API or internal model
 */
@Entity('valuations')
export class Valuation {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column('uuid')
  vehicleId: string;

  @Column('decimal', { precision: 10, scale: 2 })
  estimatedValue: number;

  @Column({ nullable: true })
  valuationSource: string; // e.g., 'RapidAPI', 'Internal Model'

  @Column('simple-json', { nullable: true })
  additionalData?: any; // Store extra data from the valuation API

  @Column({ nullable: true })
  currency: string; // e.g., 'USD', 'NGN'

  @CreateDateColumn()
  createdAt: Date;

  @ManyToOne(() => Vehicle, (vehicle) => vehicle.valuations)
  @JoinColumn({ name: 'vehicleId' })
  vehicle: Vehicle;
}

