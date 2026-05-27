import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCategoryDto } from './dto/create-category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async create(createCategoryDto: CreateCategoryDto) {
    const { name } = createCategoryDto;

    const existing = await this.prisma.category.findUnique({
      where: { name },
    });

    if (existing) {
      throw new ConflictException(`Category with name "${name}" already exists`);
    }

    return this.prisma.category.create({
      data: { name },
    });
  }

  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: {
          select: { menuItems: true },
        },
      },
    });
  }

  async findOne(id: string) {
    const category = await this.prisma.category.findUnique({
      where: { id },
    });

    if (!category) {
      throw new NotFoundException(`Category with ID "${id}" not found`);
    }

    return category;
  }

  async update(id: string, updateCategoryDto: CreateCategoryDto) {
    const { name } = updateCategoryDto;
    
    // Check if category exists
    await this.findOne(id);

    // Check if another category has the same name
    const existingWithName = await this.prisma.category.findFirst({
      where: {
        name,
        id: { not: id },
      },
    });

    if (existingWithName) {
      throw new ConflictException(`Category with name "${name}" already exists`);
    }

    return this.prisma.category.update({
      where: { id },
      data: { name },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.category.delete({
      where: { id },
    });
  }
}
