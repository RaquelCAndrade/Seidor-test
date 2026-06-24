import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class UpdateVehicleDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  plate?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  color?: string;

  @IsString()
  @IsNotEmpty()
  @IsOptional()
  brand?: string;
}
