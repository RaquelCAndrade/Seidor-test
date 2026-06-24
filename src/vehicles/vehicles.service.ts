import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { VehiclesRepository } from './vehicles.repository';
import { Vehicle } from './vehicle.entity';
import { CreateVehicleDto } from './create-vehicle.dto';
import { UpdateVehicleDto } from './update-vehicle.dto';

@Injectable()
export class VehiclesService {
  constructor(private readonly vehiclesRepository: VehiclesRepository) {}

  findAll(color?: string, brand?: string): Vehicle[] {
    return this.vehiclesRepository.findAll(color, brand);
  }

  findById(id: string): Vehicle {
    const vehicle = this.vehiclesRepository.findById(id);
    if (!vehicle)
      throw new NotFoundException(`Vehicle with id ${id} not found`);
    return vehicle;
  }

  create(dto: CreateVehicleDto): Vehicle {
    if (this.vehiclesRepository.findByPlate(dto.plate)) {
      throw new ConflictException(
        `Vehicle with plate ${dto.plate} already exists`,
      );
    }
    return this.vehiclesRepository.create(dto);
  }

  update(id: string, dto: UpdateVehicleDto): Vehicle {
    this.findById(id);
    if (dto.plate) {
      const existing = this.vehiclesRepository.findByPlate(dto.plate);
      if (existing && existing.id !== id) {
        throw new ConflictException(
          `Vehicle with plate ${dto.plate} already exists`,
        );
      }
    }
    return this.vehiclesRepository.update(id, dto)!;
  }

  delete(id: string): void {
    this.findById(id);
    this.vehiclesRepository.delete(id);
  }
}
