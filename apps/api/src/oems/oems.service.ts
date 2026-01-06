import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';

import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';

import { OEM, Prisma } from '@prisma/client';

import { CreateOemDto } from './dto/create-oem.dto';
import { FindAllOemsDto } from './dto/find-all-oems.dto';
import { OemResponseDto } from './dto/oem-response.dto';
import { UpdateOemDto } from './dto/update-oem.dto';

@Injectable()
export class OemsService {
  private readonly logger = new Logger(OemsService.name);

  constructor(private readonly prisma: PrismaService) {}

  public async create(
    createOemDto: CreateOemDto,
    createdBy: string,
  ): Promise<OEM> {
    this.logger.debug(`Creating OEM with name: ${createOemDto.name}`);

    // Check if OEM with same internalName already exists
    const existingOem = await this.prisma.oEM.findUnique({
      where: { internalName: createOemDto.internalName },
    });

    if (existingOem) {
      throw new ConflictException(
        `OEM with internal name '${createOemDto.internalName}' already exists`,
      );
    }

    // Check if portal with same internalName already exists
    const existingPortal = await this.prisma.oEMPortal.findUnique({
      where: { internalName: createOemDto.portal.internalName },
    });

    if (existingPortal) {
      throw new ConflictException(
        `Portal with internal name '${createOemDto.portal.internalName}' already exists`,
      );
    }

    // Create OEM with portal in a transaction
    return await this.prisma.$transaction(async (prisma) => {
      const oem = await prisma.oEM.create({
        data: {
          name: createOemDto.name,
          internalName: createOemDto.internalName,
          description: createOemDto.description || '',
          createdBy,
        },
      });

      await prisma.oEMPortal.create({
        data: {
          name: createOemDto.portal.name,
          internalName: createOemDto.portal.internalName,
          description: createOemDto.portal.description || '',
          baseUrl: createOemDto.portal.baseUrl,
          authUrl: createOemDto.portal.authUrl,
          claimsUrl: createOemDto.portal.claimsUrl,
          isVPNRequired: createOemDto.portal.isVPNRequired || false,
          isOTPRequired: createOemDto.portal.isOTPRequired || false,
          oemId: oem.id,
          createdBy,
        },
      });

      return oem;
    });
  }

  public async findAll(
    query: FindAllOemsDto,
  ): Promise<PaginatedResponseDto<OemResponseDto>> {
    const { page = 1, limit = 10, sortBy, sortOrder, ...filters } = query;
    const pageNumber = Math.max(1, page); // Ensure page is at least 1
    const skip = (pageNumber - 1) * limit;

    // Debug logging
    console.log('OEMs findAll filters:', filters);

    console.log('isIntegrated value:', filters.isIntegrated);

    console.log('isIntegrated type:', typeof filters.isIntegrated);

    const where: Prisma.OEMWhereInput = {
      ...(filters.name && {
        name: {
          contains: filters.name,
          mode: Prisma.QueryMode.insensitive,
        },
      }),
      ...(filters.internalName && {
        internalName: {
          contains: filters.internalName,
          mode: Prisma.QueryMode.insensitive,
        },
      }),
      ...(filters.description && {
        description: {
          contains: filters.description,
          mode: Prisma.QueryMode.insensitive,
        },
      }),
      ...(filters.isIntegrated !== undefined && {
        isIntegrated: filters.isIntegrated,
      }),
    };

    console.log('Final Prisma where clause:', JSON.stringify(where, null, 2));

    const [total, rawData] = await Promise.all([
      this.prisma.oEM.count({ where }),
      this.prisma.oEM.findMany({
        where,
        skip,
        take: limit,
        orderBy: sortBy
          ? {
              [sortBy]: sortOrder || 'asc',
            }
          : undefined,
        include: {
          portal: true,
        },
      }),
    ]);

    // Transform the data to match the DTO structure
    const data = rawData.map((oem) => ({
      ...oem,
      portal: oem.portal || undefined,
    }));

    this.logger.debug(`Found ${total} OEMs`);

    return {
      data,
      total,
      page: pageNumber,
      limit,
    };
  }

  public async findOne(id: string): Promise<OemResponseDto> {
    this.logger.debug(`Finding OEM with id: ${id}`);

    const oem = await this.prisma.oEM.findUnique({
      where: {
        id,
      },
      include: {
        portal: true,
      },
    });

    if (!oem) {
      this.logger.debug(`OEM ${id} not found`);

      throw new NotFoundException(`OEM with ID ${id} not found`);
    }

    // Transform the data to match the DTO structure
    return {
      ...oem,
      portal: oem.portal || undefined,
    };
  }

  public async update(id: string, updateOemDto: UpdateOemDto): Promise<OEM> {
    this.logger.debug(`Updating OEM with id: ${id}`);

    const existingOem = await this.findOne(id);

    // Check if OEM with same internalName already exists (excluding current OEM)
    if (updateOemDto.internalName) {
      const existingOemWithSameInternalName = await this.prisma.oEM.findFirst({
        where: {
          internalName: updateOemDto.internalName,
          id: { not: id },
        },
      });

      if (existingOemWithSameInternalName) {
        throw new ConflictException(
          `OEM with internal name '${updateOemDto.internalName}' already exists`,
        );
      }
    }

    // Check if portal with same internalName already exists (excluding current portal)
    if (updateOemDto.portal?.internalName && existingOem.portal) {
      const existingPortalWithSameInternalName =
        await this.prisma.oEMPortal.findFirst({
          where: {
            internalName: updateOemDto.portal.internalName,
            id: { not: existingOem.portal.id },
          },
        });

      if (existingPortalWithSameInternalName) {
        throw new ConflictException(
          `Portal with internal name '${updateOemDto.portal.internalName}' already exists`,
        );
      }
    }

    // Update OEM with portal in a transaction if portal data is provided
    if (updateOemDto.portal && existingOem.portal) {
      return await this.prisma.$transaction(async (prisma) => {
        // Update OEM
        const updatedOem = await prisma.oEM.update({
          where: { id },
          data: {
            ...(updateOemDto.name && { name: updateOemDto.name }),
            ...(updateOemDto.internalName && {
              internalName: updateOemDto.internalName,
            }),
            ...(updateOemDto.description !== undefined && {
              description: updateOemDto.description,
            }),
            ...(updateOemDto.isIntegrated !== undefined && {
              isIntegrated: updateOemDto.isIntegrated,
            }),
          },
        });

        // Update portal
        await prisma.oEMPortal.update({
          where: { id: existingOem.portal!.id },
          data: {
            ...(updateOemDto.portal?.name && {
              name: updateOemDto.portal.name,
            }),
            ...(updateOemDto.portal?.internalName && {
              internalName: updateOemDto.portal.internalName,
            }),
            ...(updateOemDto.portal?.description !== undefined && {
              description: updateOemDto.portal.description,
            }),
            ...(updateOemDto.portal?.baseUrl && {
              baseUrl: updateOemDto.portal.baseUrl,
            }),
            ...(updateOemDto.portal?.authUrl && {
              authUrl: updateOemDto.portal.authUrl,
            }),
            ...(updateOemDto.portal?.claimsUrl && {
              claimsUrl: updateOemDto.portal.claimsUrl,
            }),
            ...(updateOemDto.portal?.isVPNRequired !== undefined && {
              isVPNRequired: updateOemDto.portal.isVPNRequired,
            }),
            ...(updateOemDto.portal?.isOTPRequired !== undefined && {
              isOTPRequired: updateOemDto.portal.isOTPRequired,
            }),
          },
        });

        return updatedOem;
      });
    }

    // Otherwise, update only the OEM fields
    return await this.prisma.oEM.update({
      where: {
        id,
      },
      data: {
        ...(updateOemDto.name && { name: updateOemDto.name }),
        ...(updateOemDto.internalName && {
          internalName: updateOemDto.internalName,
        }),
        ...(updateOemDto.description !== undefined && {
          description: updateOemDto.description,
        }),
        ...(updateOemDto.isIntegrated !== undefined && {
          isIntegrated: updateOemDto.isIntegrated,
        }),
      },
    });
  }
}
