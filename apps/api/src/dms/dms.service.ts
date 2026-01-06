import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';

import { Injectable, Logger, NotFoundException } from '@nestjs/common';

import { Prisma } from '@prisma/client';

import { SupportedDmsResponseDto } from './dto/dms-response.dto';
import { FindAllDmsDto } from './dto/find-all-dms.dto';
import { UpdateDmsDto } from './dto/update-dms.dto';

@Injectable()
export class DmsService {
  private readonly logger = new Logger(DmsService.name);

  constructor(private readonly prisma: PrismaService) {}

  public async findAll(
    findAllDmsDto: FindAllDmsDto,
  ): Promise<PaginatedResponseDto<SupportedDmsResponseDto>> {
    const { page = 1, limit = 10, name, isIntegrated } = findAllDmsDto;
    const skip = Math.max(0, (page - 1) * limit);

    const where: Prisma.DMSWhereInput = {
      ...(name && {
        name: {
          contains: name,
          mode: Prisma.QueryMode.insensitive,
        },
      }),
      ...{
        isIntegrated,
      },
    };

    console.info('where ', where);

    console.info('isIntegrated ', isIntegrated);

    console.info('findAllDmsDto ', findAllDmsDto);

    const [total, data] = await Promise.all([
      this.prisma.dMS.count({ where }),
      this.prisma.dMS.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          name: 'asc',
        },
      }),
    ]);

    return {
      data,
      total,
      page,
      limit,
    };
  }

  public async findOne(id: string): Promise<SupportedDmsResponseDto> {
    this.logger.debug(`Finding DMS with id: ${id}`);

    const dms = await this.prisma.dMS.findUnique({
      where: { id },
    });

    if (!dms) {
      throw new NotFoundException(`DMS with id ${id} not found`);
    }

    return dms;
  }

  public async update(
    id: string,
    updateDmsDto: UpdateDmsDto,
  ): Promise<SupportedDmsResponseDto> {
    await this.findOne(id);

    return await this.prisma.dMS.update({
      where: { id },
      data: updateDmsDto,
    });
  }
}
