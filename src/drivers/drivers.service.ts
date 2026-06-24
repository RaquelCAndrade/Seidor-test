import { Injectable, NotFoundException } from '@nestjs/common';
import { DriversRepository } from './drivers.repository';
import { Driver } from './drivers.entity';
import { CreateDriverDto, UpdateDriverDto } from './drivers.dto';

@Injectable()
export class DriversService {
  constructor(private readonly driversRepository: DriversRepository) {}

  findAll(name?: string): Driver[] {
    return this.driversRepository.findAll(name);
  }

  findById(id: string): Driver {
    const driver = this.driversRepository.findById(id);
    if (!driver) throw new NotFoundException(`Driver with id ${id} not found`);
    return driver;
  }

  create(dto: CreateDriverDto): Driver {
    return this.driversRepository.create(dto);
  }

  update(id: string, dto: UpdateDriverDto): Driver {
    this.findById(id);
    return this.driversRepository.update(id, dto)!;
  }

  delete(id: string): void {
    this.findById(id);
    this.driversRepository.delete(id);
  }
}
