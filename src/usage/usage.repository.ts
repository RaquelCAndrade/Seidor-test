import { Injectable } from '@nestjs/common';
import { Usage } from './usage.entity';

@Injectable()
export class UsageRepository {
  private usages: Usage[] = [];
  private idCounter = 0;

  private nextId(): string {
    this.idCounter++;
    return String(this.idCounter).padStart(2, '0');
  }

  findAll(): Usage[] {
    return this.usages;
  }

  findById(id: string): Usage | undefined {
    return this.usages.find((u) => u.id === id);
  }

  findActiveByVehicleId(vehicleId: string): Usage | undefined {
    return this.usages.find((u) => u.vehicleId === vehicleId && !u.endDate);
  }

  findActiveByDriverId(driverId: string): Usage | undefined {
    return this.usages.find((u) => u.driverId === driverId && !u.endDate);
  }

  create(data: Omit<Usage, 'id'>): Usage {
    const usage: Usage = { id: this.nextId(), ...data };
    this.usages.push(usage);
    return usage;
  }

  endUsage(id: string): void {
    const usage = this.usages.find((u) => u.id === id);
    if (usage) usage.endDate = new Date();
  }
}
