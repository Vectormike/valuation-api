import { IsString, IsNumber, IsEmail, IsOptional, Min, Max } from 'class-validator';

export class CreateLoanApplicationDto {
  @IsString()
  vehicleId: string;

  @IsString()
  applicantName: string;

  @IsEmail()
  applicantEmail: string;

  @IsString()
  applicantPhone: string;

  @IsOptional()
  @IsString()
  applicantAddress?: string;

  @IsNumber()
  @Min(1000)
  requestedAmount: number;

  @IsNumber()
  @Min(6)
  @Max(84)
  loanTerm: number;

  @IsOptional()
  @IsNumber()
  @Min(300)
  @Max(850)
  creditScore?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  monthlyIncome?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  monthlyExpenses?: number;
}

