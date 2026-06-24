import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { UsageService } from './usage.service';
import { UsageResponseDto } from './usage-response.dto';
import { CreateUsageDto } from './usage.dto';
import { Usage } from './usage.entity';

@Controller('usage')
export class UsageController {
  constructor(private readonly usageService: UsageService) {}

  @Get()
  findAll(): UsageResponseDto[] {
    return this.usageService.findAll();
  }

  @Post()
  @HttpCode(201)
  create(@Body() dto: CreateUsageDto): Usage {
    return this.usageService.create(dto);
  }

  @Patch(':id/end')
  endUsage(@Param('id') id: string): Usage {
    return this.usageService.endUsage(id);
  }

  @Patch('vehicle/:vehicleId/end')
  endUsageByVehicle(@Param('vehicleId') vehicleId: string): Usage {
    return this.usageService.endUsageByVehicleId(vehicleId);
  }

  @Patch('driver/:driverId/end')
  endUsageByDriver(@Param('driverId') driverId: string): Usage {
    return this.usageService.endUsageByDriverId(driverId);
  }
}
