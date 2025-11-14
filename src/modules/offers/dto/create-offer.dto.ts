import { IsString, IsNumber, IsOptional, Min, IsDateString } from 'class-validator';

export class CreateOfferDto {
  @IsString()
  loanApplicationId: string;

  @IsNumber()
  @Min(0)
  offeredAmount: number;

  @IsNumber()
  @Min(0)
  @Min(0.01)
  interestRate: number;

  @IsNumber()
  @Min(6)
  loanTerm: number;

  @IsNumber()
  @Min(0)
  monthlyPayment: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  downPayment?: number;

  @IsOptional()
  @IsDateString()
  expiresAt?: Date;

  @IsOptional()
  @IsString()
  terms?: string;
}

