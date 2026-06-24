import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateDriverDto {
  @IsString()
  @IsNotEmpty()
  name: string;
}

export class UpdateDriverDto {
  @IsString()
  @IsNotEmpty()
  @IsOptional()
  name?: string;
}
