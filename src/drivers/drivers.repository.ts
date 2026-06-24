import { Injectable } from '@nestjs/common';
import { Driver } from './drivers.entity';

@Injectable()
export class DriversRepository {
  private drivers: Driver[] = [];
  private idCounter = 0;

  private nextId(): string {
    this.idCounter++;
    return String(this.idCounter).padStart(2, '0');
  }

  findAll(name?: string): Driver[] {
    if (!name) return this.drivers;
    return this.drivers.filter((d) =>
      d.name.toLowerCase().includes(name.toLowerCase()),
    );
  }

  findById(id: string): Driver | undefined {
    return this.drivers.find((d) => d.id === id);
  }

  create(data: Omit<Driver, 'id'>): Driver {
    const driver: Driver = { id: this.nextId(), ...data };
    this.drivers.push(driver);
    return driver;
  }

  update(id: string, data: Partial<Omit<Driver, 'id'>>): Driver | undefined {
    const driver = this.findById(id);
    if (!driver) return undefined;
    Object.assign(driver, data);
    return driver;
  }

  delete(id: string): boolean {
    const index = this.drivers.findIndex((d) => d.id === id);
    if (index === -1) return false;
    this.drivers.splice(index, 1);
    return true;
  }
}
