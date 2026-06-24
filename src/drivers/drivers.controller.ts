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
import { DriversService } from './drivers.service';
import { CreateDriverDto, UpdateDriverDto } from './drivers.dto';
import { Driver } from './drivers.entity';

@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}

  @Get()
  findAll(@Query('name') name?: string): Driver[] {
    return this.driversService.findAll(name);
  }

  @Get(':id')
  findById(@Param('id') id: string): Driver {
    return this.driversService.findById(id);
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateDriverDto): Driver {
    return this.driversService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateDriverDto): Driver {
    return this.driversService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  delete(@Param('id') id: string): void {
    this.driversService.delete(id);
  }
}
