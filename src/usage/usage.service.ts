import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UsageRepository } from './usage.repository';
import { VehiclesService } from '../vehicles/vehicles.service';
import { DriversService } from '../drivers/drivers.service';
import { CreateUsageDto } from './usage.dto';
import { Usage } from './usage.entity';
import { UsageResponseDto } from './usage-response.dto';

@Injectable()
export class UsageService {
  constructor(
    private readonly usageRepository: UsageRepository,
    private readonly vehiclesService: VehiclesService,
    private readonly driversService: DriversService,
  ) {}

  findAll(): UsageResponseDto[] {
    return this.usageRepository.findAll().map((usage) => {
      const vehicle = this.vehiclesService.findById(usage.vehicleId);
      const driver = this.driversService.findById(usage.driverId);
      return {
        id: usage.id,
        startDate: usage.startDate,
        endDate: usage.endDate ?? null,
        reason: usage.reason,
        driver: { id: driver.id, name: driver.name },
        vehicle: {
          id: vehicle.id,
          plate: vehicle.plate,
          color: vehicle.color,
          brand: vehicle.brand,
        },
      };
    });
  }

  create(dto: CreateUsageDto): Usage {
    this.vehiclesService.findById(dto.vehicleId);
    this.driversService.findById(dto.driverId);

    if (this.usageRepository.findActiveByVehicleId(dto.vehicleId)) {
      throw new ConflictException('This vehicle is already in use');
    }

    if (this.usageRepository.findActiveByDriverId(dto.driverId)) {
      throw new ConflictException('This driver is already using a vehicle');
    }

    return this.usageRepository.create({
      startDate: dto.startDate ? new Date(dto.startDate) : new Date(),
      driverId: dto.driverId,
      vehicleId: dto.vehicleId,
      reason: dto.reason,
    });
  }

  endUsage(id: string): Usage {
    const usage = this.usageRepository.findById(id);
    if (!usage) throw new NotFoundException(`Usage with id ${id} not found`);
    if (usage.endDate)
      throw new ConflictException('This usage has already ended');
    this.usageRepository.endUsage(id);
    return usage;
  }

  endUsageByVehicleId(vehicleId: string): Usage {
    this.vehiclesService.findById(vehicleId);
    const usage = this.usageRepository.findActiveByVehicleId(vehicleId);
    if (!usage) {
      throw new NotFoundException('No active usage found for this vehicle');
    }
    this.usageRepository.endUsage(usage.id);
    return usage;
  }

  endUsageByDriverId(driverId: string): Usage {
    this.driversService.findById(driverId);
    const usage = this.usageRepository.findActiveByDriverId(driverId);
    if (!usage) {
      throw new NotFoundException('No active usage found for this driver');
    }
    this.usageRepository.endUsage(usage.id);
    return usage;
  }
}
