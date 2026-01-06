import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';

import { Injectable, Logger, NotFoundException } from '@nestjs/common';

import { Prisma, Role, RoleName } from '@prisma/client';

import { FindAllRolesDto } from './dto/find-all-roles.dto';
import { UpdateRoleDto } from './dto/update-role.dto';

@Injectable()
export class RolesService {
  private readonly logger = new Logger(RolesService.name);

  constructor(private readonly prisma: PrismaService) {}

  public async findAll(
    query: FindAllRolesDto,
  ): Promise<PaginatedResponseDto<Role>> {
    this.logger.debug('Finding all roles');

    const { page = 1, limit = 10, sortBy, sortOrder, ...filters } = query;
    const pageNumber = Math.max(1, page); // Ensure page is at least 1
    const skip = (pageNumber - 1) * limit;

    const where: Prisma.RoleWhereInput = {
      ...(filters.description && {
        description: {
          contains: filters.description,
          mode: Prisma.QueryMode.insensitive,
        },
      }),
    };

    const [total, data] = await Promise.all([
      this.prisma.role.count({ where }),
      this.prisma.role.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortBy ? { [sortBy]: sortOrder || 'asc' } : undefined,
      }),
    ]);

    this.logger.debug(`Found ${total} roles`);

    return {
      data,
      total,
      page: pageNumber,
      limit,
    };
  }

  public async findOne(id: string): Promise<Role> {
    this.logger.debug(`Finding role with id: ${id}`);

    const role = await this.prisma.role.findUnique({
      where: {
        id,
      },
    });

    if (!role) {
      this.logger.debug(`Role ${id} not found`);

      throw new NotFoundException(`Role with ID ${id} not found`);
    }

    return role;
  }

  public async findByName(name: RoleName): Promise<Role | null> {
    return this.prisma.role.findFirst({
      where: { name },
    });
  }

  public async update(id: string, updateRoleDto: UpdateRoleDto): Promise<Role> {
    this.logger.debug(`Updating role with id: ${id}`);

    await this.findOne(id);

    const updatedRole = await this.prisma.role.update({
      where: { id },
      data: {
        ...updateRoleDto,
      },
    });

    this.logger.debug(`Successfully updated role ${id}`);

    return updatedRole;
  }
}
