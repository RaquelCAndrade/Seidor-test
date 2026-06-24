import { Injectable } from '@nestjs/common';
import { Vehicle } from './vehicle.entity';

@Injectable()
export class VehiclesRepository {
  private vehicles: Vehicle[] = [];
  private idCounter = 0;

  private nextId(): string {
    this.idCounter++;
    return String(this.idCounter).padStart(2, '0');
  }

  findAll(color?: string, brand?: string): Vehicle[] {
    return this.vehicles.filter((v) => {
      if (color && v.color.toLowerCase() !== color.toLowerCase()) return false;
      if (brand && v.brand.toLowerCase() !== brand.toLowerCase()) return false;
      return true;
    });
  }

  findById(id: string): Vehicle | undefined {
    return this.vehicles.find((v) => v.id === id);
  }

  findByPlate(plate: string): Vehicle | undefined {
    return this.vehicles.find((v) => v.plate === plate);
  }

  create(data: Omit<Vehicle, 'id'>): Vehicle {
    const vehicle: Vehicle = { id: this.nextId(), ...data };
    this.vehicles.push(vehicle);
    return vehicle;
  }

  update(id: string, data: Partial<Omit<Vehicle, 'id'>>): Vehicle | undefined {
    const vehicle = this.findById(id);
    if (!vehicle) return undefined;
    Object.assign(vehicle, data);
    return vehicle;
  }

  delete(id: string): boolean {
    const index = this.vehicles.findIndex((v) => v.id === id);
    if (index === -1) return false;
    this.vehicles.splice(index, 1);
    return true;
  }
}
