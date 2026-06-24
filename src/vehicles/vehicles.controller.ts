import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { VehiclesService } from './vehicles.service';
import { CreateVehicleDto } from './create-vehicle.dto';
import { UpdateVehicleDto } from './update-vehicle.dto';
import { Vehicle } from './vehicle.entity';

@Controller('vehicles')
export class VehiclesController {
  constructor(private readonly vehiclesService: VehiclesService) {}

  @Get()
  findAll(
    @Query('color') color?: string,
    @Query('brand') brand?: string,
  ): Vehicle[] {
    return this.vehiclesService.findAll(color, brand);
  }

  @Get(':id')
  findById(@Param('id') id: string): Vehicle {
    return this.vehiclesService.findById(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateVehicleDto): Vehicle {
    return this.vehiclesService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateVehicleDto): Vehicle {
    return this.vehiclesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@Param('id') id: string): void {
    this.vehiclesService.delete(id);
  }
}
