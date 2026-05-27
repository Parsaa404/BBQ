import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  async create(createMenuItemDto: CreateMenuItemDto) {
    const { categoryId, price, ...data } = createMenuItemDto;

    // Check if category exists
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });
    
    if (!category) {
      throw new NotFoundException(`Category with ID "${categoryId}" not found`);
    }

    return this.prisma.menuItem.create({
      data: {
        ...data,
        price: parseFloat(price),
        category: { connect: { id: categoryId } },
      },
      include: { category: true },
    });
  }

  async findAll(categoryId?: string, search?: string, availableOnly?: boolean) {
    const where: any = {};

    if (categoryId) {
      where.categoryId = categoryId;
    }

    if (availableOnly) {
      where.available = true;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    return this.prisma.menuItem.findMany({
      where,
      orderBy: [
        { category: { name: 'asc' } },
        { name: 'asc' },
      ],
      include: { category: true },
    });
  }

  async findOne(id: string) {
    const item = await this.prisma.menuItem.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!item) {
      throw new NotFoundException(`Menu item with ID "${id}" not found`);
    }

    return item;
  }

  async update(id: string, updateMenuItemDto: UpdateMenuItemDto) {
    await this.findOne(id); // Check existence

    const { categoryId, price, ...data } = updateMenuItemDto;
    const updateData: any = { ...data };

    if (categoryId) {
      const category = await this.prisma.category.findUnique({
        where: { id: categoryId },
      });
      if (!category) {
        throw new NotFoundException(`Category with ID "${categoryId}" not found`);
      }
      updateData.category = { connect: { id: categoryId } };
    }

    if (price !== undefined) {
      updateData.price = parseFloat(price);
    }

    return this.prisma.menuItem.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id); // Check existence
    return this.prisma.menuItem.delete({
      where: { id },
    });
  }
}
