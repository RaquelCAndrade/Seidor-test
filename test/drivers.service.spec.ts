import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { DriversRepository } from '../src/drivers/drivers.repository';
import { DriversService } from '../src/drivers/drivers.service';

const mockDriver = { id: '01', name: 'João Silva' };

describe('DriversService', () => {
  let service: DriversService;
  let repository: jest.Mocked<DriversRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DriversService,
        {
          provide: DriversRepository,
          useValue: {
            findAll: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<DriversService>(DriversService);
    repository = module.get(DriversRepository);
  });

  describe('findAll', () => {
    it('should return all drivers when no filter is provided', () => {
      repository.findAll.mockReturnValue([mockDriver]);

      const result = service.findAll();

      expect(result).toEqual([mockDriver]);
      expect(repository.findAll).toHaveBeenCalledWith(undefined);
    });

    it('should pass name filter to repository', () => {
      repository.findAll.mockReturnValue([mockDriver]);

      service.findAll('João');

      expect(repository.findAll).toHaveBeenCalledWith('João');
    });
  });

  describe('findById', () => {
    it('should return the driver when found', () => {
      repository.findById.mockReturnValue(mockDriver);

      const result = service.findById('01');

      expect(result).toEqual(mockDriver);
    });

    it('should throw NotFoundException when driver does not exist', () => {
      repository.findById.mockReturnValue(undefined);

      expect(() => service.findById('99')).toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('should create and return the driver', () => {
      const dto = { name: 'João Silva' };
      repository.create.mockReturnValue(mockDriver);

      const result = service.create(dto);

      expect(result).toEqual(mockDriver);
      expect(repository.create).toHaveBeenCalledWith(dto);
    });
  });

  describe('update', () => {
    it('should update and return the driver', () => {
      const dto = { name: 'João Santos' };
      const updated = { ...mockDriver, name: 'João Santos' };
      repository.findById.mockReturnValue(mockDriver);
      repository.update.mockReturnValue(updated);

      const result = service.update('01', dto);

      expect(result).toEqual(updated);
      expect(repository.update).toHaveBeenCalledWith('01', dto);
    });

    it('should throw NotFoundException when driver does not exist', () => {
      repository.findById.mockReturnValue(undefined);

      expect(() => service.update('99', { name: 'Novo Nome' })).toThrow(
        NotFoundException,
      );
    });
  });

  describe('delete', () => {
    it('should delete the driver', () => {
      repository.findById.mockReturnValue(mockDriver);
      repository.delete.mockReturnValue(true);

      expect(() => service.delete('01')).not.toThrow();
      expect(repository.delete).toHaveBeenCalledWith('01');
    });

    it('should throw NotFoundException when driver does not exist', () => {
      repository.findById.mockReturnValue(undefined);

      expect(() => service.delete('99')).toThrow(NotFoundException);
    });
  });
});
