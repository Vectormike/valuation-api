import { IsString, IsOptional } from 'class-validator';

export class CreateValuationDto {
  @IsString()
  vin: string;

  @IsOptional()
  @IsString()
  vehicleId?: string;
}

