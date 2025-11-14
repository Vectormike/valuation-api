import { IsEnum, IsOptional, IsString } from 'class-validator';
import { LoanStatus } from '../../../entities/loan-application.entity';

export class UpdateLoanStatusDto {
  @IsEnum(LoanStatus)
  status: LoanStatus;

  @IsOptional()
  @IsString()
  reason?: string;
}

