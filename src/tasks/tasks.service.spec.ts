/* eslint-disable @typescript-eslint/unbound-method */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { PrismaService } from '../prisma.service';
import { NotFoundException } from '@nestjs/common';
import { TaskStatus, TaskPriority } from '@prisma/client';

const mockPrismaService = {
  task: {
    create: jest.fn(),
    findMany: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

describe('TasksService', () => {
  let service: TasksService;
  let prisma: PrismaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks(); 
  });

  it('debería estar definido', () => {
    expect(service).toBeDefined();
  });

  describe('findOne', () => {
    it('debería retornar una tarea si existe', async () => {
      const mockTask = {
        id: 1,
        title: 'Test',
        description: null,
        status: TaskStatus.pending,
        priority: TaskPriority.medium,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(prisma.task, 'findUnique').mockResolvedValue(mockTask);

      const result = await service.findOne(1);

      expect(result).toEqual(mockTask);
      expect(prisma.task.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    });

    it('debería lanzar NotFoundException si la tarea no existe', async () => {
      jest.spyOn(prisma.task, 'findUnique').mockResolvedValue(null);

      await expect(service.findOne(999)).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('debería crear y retornar una tarea', async () => {
      const dto = {
        title: 'Nueva tarea',
        description: 'Test',
        priority: TaskPriority.high,
      };
      const mockCreatedTask = {
        id: 1,
        ...dto,
        status: TaskStatus.pending,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest
        .spyOn(prisma.task, 'create')
        .mockResolvedValue(mockCreatedTask as any);

      const result = await service.create(dto as any);

      expect(result).toEqual(mockCreatedTask);
      expect(prisma.task.create).toHaveBeenCalledWith({ data: dto });
    });
  });

  describe('findAll', () => {
    it('debería retornar un arreglo de tareas filtrado', async () => {
      const mockTasks = [
        {
          id: 1,
          title: 'Test',
          status: TaskStatus.done,
          priority: TaskPriority.low,
          description: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      jest.spyOn(prisma.task, 'findMany').mockResolvedValue(mockTasks);

      const filterDto = { status: TaskStatus.done };
      const result = await service.findAll(filterDto);

      expect(result).toEqual(mockTasks);
      expect(prisma.task.findMany).toHaveBeenCalledWith({
        where: { status: TaskStatus.done },
        orderBy: { createdAt: 'desc' },
      });
    });
  });
});
