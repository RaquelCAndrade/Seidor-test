import { ConflictException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { VehiclesRepository } from '../src/vehicles/vehicles.repository';
import { VehiclesService } from '../src/vehicles/vehicles.service';

const mockVehicle = {
  id: '01',
  plate: 'ABC-1234',
  color: 'Preto',
  brand: 'Toyota',
};

describe('VehiclesService', () => {
  let service: VehiclesService;
  let repository: jest.Mocked<VehiclesRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiclesService,
        {
          provide: VehiclesRepository,
          useValue: {
            findAll: jest.fn(),
            findById: jest.fn(),
            findByPlate: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<VehiclesService>(VehiclesService);
    repository = module.get(VehiclesRepository);
  });

  describe('findAll', () => {
    it('should return all vehicles when no filters are provided', () => {
      repository.findAll.mockReturnValue([mockVehicle]);

      const result = service.findAll();

      expect(result).toEqual([mockVehicle]);
      expect(repository.findAll).toHaveBeenCalledWith(undefined, undefined);
    });

    it('should pass color filter to repository', () => {
      repository.findAll.mockReturnValue([mockVehicle]);

      service.findAll('Preto');

      expect(repository.findAll).toHaveBeenCalledWith('Preto', undefined);
    });

    it('should pass brand filter to repository', () => {
      repository.findAll.mockReturnValue([mockVehicle]);

      service.findAll(undefined, 'Toyota');

      expect(repository.findAll).toHaveBeenCalledWith(undefined, 'Toyota');
    });
  });

  describe('findById', () => {
    it('should return the vehicle when found', () => {
      repository.findById.mockReturnValue(mockVehicle);

      const result = service.findById('01');

      expect(result).toEqual(mockVehicle);
    });

    it('should throw NotFoundException when vehicle does not exist', () => {
      repository.findById.mockReturnValue(undefined);

      expect(() => service.findById('99')).toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return the vehicle', () => {
      const dto = { plate: 'ABC-1234', color: 'Preto', brand: 'Toyota' };
      repository.findByPlate.mockReturnValue(undefined);
      repository.create.mockReturnValue(mockVehicle);

      const result = service.create(dto);

      expect(result).toEqual(mockVehicle);
      expect(repository.create).toHaveBeenCalledWith(dto);
    });

    it('should throw ConflictException when plate is already registered', () => {
      repository.findByPlate.mockReturnValue(mockVehicle);

      expect(() =>
        service.create({ plate: 'ABC-1234', color: 'Branco', brand: 'Honda' }),
      ).toThrow(ConflictException);
    });
  });

  describe('update', () => {
    it('should update and return the vehicle', () => {
      const dto = { color: 'Branco' };
      const updated = { ...mockVehicle, color: 'Branco' };
      repository.findById.mockReturnValue(mockVehicle);
      repository.update.mockReturnValue(updated);

      const result = service.update('01', dto);

      expect(result).toEqual(updated);
      expect(repository.update).toHaveBeenCalledWith('01', dto);
    });

    it('should throw NotFoundException when vehicle does not exist', () => {
      repository.findById.mockReturnValue(undefined);

      expect(() => service.update('99', { color: 'Branco' })).toThrow(
        NotFoundException,
      );
    });

    it('should throw ConflictException when new plate belongs to another vehicle', () => {
      const otherVehicle = { id: '02', plate: 'ABC-1234', color: 'Branco', brand: 'Honda' };
      repository.findById.mockReturnValue(mockVehicle);
      repository.findByPlate.mockReturnValue(otherVehicle);

      expect(() => service.update('01', { plate: 'ABC-1234' })).toThrow(
        ConflictException,
      );
    });

    it('should allow updating plate to the same value of the same vehicle', () => {
      const updated = { ...mockVehicle };
      repository.findById.mockReturnValue(mockVehicle);
      repository.findByPlate.mockReturnValue(mockVehicle);
      repository.update.mockReturnValue(updated);

      expect(() => service.update('01', { plate: 'ABC-1234' })).not.toThrow();
    });
  });

  describe('delete', () => {
    it('should delete the vehicle', () => {
      repository.findById.mockReturnValue(mockVehicle);
      repository.delete.mockReturnValue(true);

      expect(() => service.delete('01')).not.toThrow();
      expect(repository.delete).toHaveBeenCalledWith('01');
    });

    it('should throw NotFoundException when vehicle does not exist', () => {
      repository.findById.mockReturnValue(undefined);

      expect(() => service.delete('99')).toThrow(NotFoundException);
    });
  });
});
