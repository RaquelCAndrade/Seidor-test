import { Module } from '@nestjs/common';
import { AppService } from './app.service';
import { DriversModule } from './drivers/drivers.module';
import { UsageModule } from './usage/usage.module';
import { VehiclesModule } from './vehicles/vehicles.module';

@Module({
  imports: [DriversModule, UsageModule, VehiclesModule],
  controllers: [],
  providers: [AppService],
})
export class AppModule {}
