import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DriversService } from '../src/drivers/drivers.service';
import { VehiclesService } from '../src/vehicles/vehicles.service';
import { UsageRepository } from '../src/usage/usage.repository';
import { UsageService } from '../src/usage/usage.service';

const mockVehicle = {
  id: '01',
  plate: 'ABC-1234',
  color: 'Preto',
  brand: 'Toyota',
};
const mockDriver = { id: '01', name: 'João Silva' };
const mockUsage = {
  id: '01',
  startDate: new Date('2026-01-01T10:00:00.000Z'),
  endDate: undefined,
  driverId: '01',
  vehicleId: '01',
  reason: 'Entrega',
};

describe('UsageService', () => {
  let service: UsageService;
  let usageRepository: jest.Mocked<UsageRepository>;
  let vehiclesService: jest.Mocked<VehiclesService>;
  let driversService: jest.Mocked<DriversService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsageService,
        {
          provide: UsageRepository,
          useValue: {
            findAll: jest.fn(),
            findById: jest.fn(),
            findActiveByVehicleId: jest.fn(),
            findActiveByDriverId: jest.fn(),
            create: jest.fn(),
            endUsage: jest.fn(),
          },
        },
        {
          provide: VehiclesService,
          useValue: { findById: jest.fn() },
        },
        {
          provide: DriversService,
          useValue: { findById: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<UsageService>(UsageService);
    usageRepository = module.get(UsageRepository);
    vehiclesService = module.get(VehiclesService);
    driversService = module.get(DriversService);
  });

  describe('findAll', () => {
    it('should return enriched list with driver and vehicle data', () => {
      usageRepository.findAll.mockReturnValue([mockUsage]);
      vehiclesService.findById.mockReturnValue(mockVehicle);
      driversService.findById.mockReturnValue(mockDriver);

      const result = service.findAll();

      expect(result).toHaveLength(1);
      expect(result[0].driver).toEqual({ id: '01', name: 'João Silva' });
      expect(result[0].vehicle).toEqual({
        id: '01',
        plate: 'ABC-1234',
        color: 'Preto',
        brand: 'Toyota',
      });
    });

    it('should return endDate as null when usage is still active', () => {
      usageRepository.findAll.mockReturnValue([mockUsage]);
      vehiclesService.findById.mockReturnValue(mockVehicle);
      driversService.findById.mockReturnValue(mockDriver);

      const result = service.findAll();

      expect(result[0].endDate).toBeNull();
    });

    it('should return endDate when usage has been ended', () => {
      const endDate = new Date('2026-01-01T18:00:00.000Z');
      const endedUsage = { ...mockUsage, endDate };
      usageRepository.findAll.mockReturnValue([endedUsage]);
      vehiclesService.findById.mockReturnValue(mockVehicle);
      driversService.findById.mockReturnValue(mockDriver);

      const result = service.findAll();

      expect(result[0].endDate).toEqual(endDate);
    });
  });

  describe('create', () => {
    beforeEach(() => {
      vehiclesService.findById.mockReturnValue(mockVehicle);
      driversService.findById.mockReturnValue(mockDriver);
      usageRepository.findActiveByVehicleId.mockReturnValue(undefined);
      usageRepository.findActiveByDriverId.mockReturnValue(undefined);
      usageRepository.create.mockReturnValue(mockUsage);
    });

    it('should create and return the usage', () => {
      const result = service.create({
        vehicleId: '01',
        driverId: '01',
        reason: 'Entrega',
      });

      expect(result).toEqual(mockUsage);
      expect(usageRepository.create).toHaveBeenCalled();
    });

    it('should use the provided startDate', () => {
      service.create({
        vehicleId: '01',
        driverId: '01',
        reason: 'Entrega',
        startDate: '2026-01-01T10:00:00.000Z',
      });

      expect(usageRepository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          startDate: new Date('2026-01-01T10:00:00.000Z'),
        }),
      );
    });

    it('should use current date as startDate when not provided', () => {
      const before = new Date();
      service.create({ vehicleId: '01', driverId: '01', reason: 'Entrega' });
      const after = new Date();

      const calledWith = usageRepository.create.mock.calls[0][0];
      expect(calledWith.startDate.getTime()).toBeGreaterThanOrEqual(
        before.getTime(),
      );
      expect(calledWith.startDate.getTime()).toBeLessThanOrEqual(
        after.getTime(),
      );
    });

    it('should throw NotFoundException when vehicle does not exist', () => {
      vehiclesService.findById.mockImplementation(() => {
        throw new NotFoundException();
      });

      expect(() =>
        service.create({ vehicleId: '99', driverId: '01', reason: 'Entrega' }),
      ).toThrow(NotFoundException);
    });

    it('should throw NotFoundException when driver does not exist', () => {
      driversService.findById.mockImplementation(() => {
        throw new NotFoundException();
      });

      expect(() =>
        service.create({ vehicleId: '01', driverId: '99', reason: 'Entrega' }),
      ).toThrow(NotFoundException);
    });

    it('should throw ConflictException when vehicle is already in use', () => {
      usageRepository.findActiveByVehicleId.mockReturnValue(mockUsage);

      expect(() =>
        service.create({ vehicleId: '01', driverId: '01', reason: 'Entrega' }),
      ).toThrow(ConflictException);
    });

    it('should throw ConflictException when driver is already using another vehicle', () => {
      usageRepository.findActiveByDriverId.mockReturnValue(mockUsage);

      expect(() =>
        service.create({ vehicleId: '01', driverId: '01', reason: 'Entrega' }),
      ).toThrow(ConflictException);
    });
  });

  describe('endUsage', () => {
    it('should end a usage and return it', () => {
      usageRepository.findById.mockReturnValue(mockUsage);

      const result = service.endUsage('01');

      expect(usageRepository.endUsage).toHaveBeenCalledWith('01');
      expect(result).toBe(mockUsage);
    });

    it('should throw NotFoundException when usage does not exist', () => {
      usageRepository.findById.mockReturnValue(undefined);

      expect(() => service.endUsage('99')).toThrow(NotFoundException);
    });

    it('should throw ConflictException when usage is already ended', () => {
      const endedUsage = { ...mockUsage, endDate: new Date() };
      usageRepository.findById.mockReturnValue(endedUsage);

      expect(() => service.endUsage('01')).toThrow(ConflictException);
    });
  });

  describe('endUsageByVehicleId', () => {
    it('should end the active usage for a vehicle', () => {
      vehiclesService.findById.mockReturnValue(mockVehicle);
      usageRepository.findActiveByVehicleId.mockReturnValue(mockUsage);

      const result = service.endUsageByVehicleId('01');

      expect(usageRepository.endUsage).toHaveBeenCalledWith('01');
      expect(result).toBe(mockUsage);
    });

    it('should throw NotFoundException when vehicle does not exist', () => {
      vehiclesService.findById.mockImplementation(() => {
        throw new NotFoundException();
      });

      expect(() => service.endUsageByVehicleId('99')).toThrow(
        NotFoundException,
      );
    });

    it('should throw NotFoundException when vehicle has no active usage', () => {
      vehiclesService.findById.mockReturnValue(mockVehicle);
      usageRepository.findActiveByVehicleId.mockReturnValue(undefined);

      expect(() => service.endUsageByVehicleId('01')).toThrow(
        NotFoundException,
      );
    });
  });

  describe('endUsageByDriverId', () => {
    it('should end the active usage for a driver', () => {
      driversService.findById.mockReturnValue(mockDriver);
      usageRepository.findActiveByDriverId.mockReturnValue(mockUsage);

      const result = service.endUsageByDriverId('01');

      expect(usageRepository.endUsage).toHaveBeenCalledWith('01');
      expect(result).toBe(mockUsage);
    });

    it('should throw NotFoundException when driver does not exist', () => {
      driversService.findById.mockImplementation(() => {
        throw new NotFoundException();
      });

      expect(() => service.endUsageByDriverId('99')).toThrow(NotFoundException);
    });

    it('should throw NotFoundException when driver has no active usage', () => {
      driversService.findById.mockReturnValue(mockDriver);
      usageRepository.findActiveByDriverId.mockReturnValue(undefined);

      expect(() => service.endUsageByDriverId('01')).toThrow(NotFoundException);
    });
  });
});
