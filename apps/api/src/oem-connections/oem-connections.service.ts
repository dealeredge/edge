import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';

import {
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';

import { OEMConnection, Prisma, RoleName } from '@prisma/client';

import { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { CreateOemConnectionDto } from './dto/create-oem-connection.dto';
import { FindAllOemConnectionsDto } from './dto/find-all-oem-connections.dto';
import { UpdateOemConnectionDto } from './dto/update-oem-connection.dto';

@Injectable()
export class OemConnectionsService {
  private readonly logger = new Logger(OemConnectionsService.name);

  constructor(private readonly prisma: PrismaService) {}

  public async create(
    createOemConnectionDto: CreateOemConnectionDto,
    user: CurrentUserData,
  ): Promise<OEMConnection> {
    this.logger.debug(
      `Creating OEM connection for user: ${user.id}, dealership: ${createOemConnectionDto.dealershipId}`,
    );

    const { oemId, dealershipId, username, password, metadata } = createOemConnectionDto;

    // Check if a connection already exists for this dealership and OEM
    const existingConnection = await this.prisma.oEMConnection.findFirst({
      where: {
        dealershipId,
        oemId,
      },
      include: {
        oem: true,
        dealership: true,
      },
    });

    if (existingConnection) {
      this.logger.debug(
        `OEM connection already exists for dealership: ${existingConnection.dealership.name} and OEM: ${existingConnection.oem.name}`,
      );

      throw new ConflictException(
        `An OEM connection already exists for ${existingConnection.dealership.name} and ${existingConnection.oem.name}. Each dealership can only have one connection per OEM.`,
      );
    }

    return this.prisma.oEMConnection.create({
      data: {
        username,
        password,
        metadata: metadata ? JSON.parse(JSON.stringify(metadata)) : [],
        user: {
          connect: {
            id: user.id,
          },
        },
        oem: {
          connect: {
            id: oemId,
          },
        },
        dealership: {
          connect: {
            id: dealershipId,
          },
        },
        createdBy: user.id,
      },
      include: {
        user: true,
        oem: true,
        dealership: true,
      },
    });
  }

  public async findAll(
    query: FindAllOemConnectionsDto,
    user: CurrentUserData,
  ): Promise<PaginatedResponseDto<OEMConnection>> {
    // Allow SUPER_ADMIN and STAFF_ADMIN to see all OEM connections
    const isAdmin =
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER;

    if (!isAdmin && !user.dealershipId) {
      throw new UnauthorizedException(
        'User is not associated with a dealership',
      );
    }

    this.logger.debug(
      `Finding all OEM connections for dealership: ${user.dealershipId}`,
    );

    const {
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    // Ensure page and limit are positive numbers
    const validatedPage = Math.max(1, Number(page));
    const validatedLimit = Math.max(1, Number(limit));
    const skip = (validatedPage - 1) * validatedLimit;

    const where: Prisma.OEMConnectionWhereInput = {
      ...(!isAdmin && user.dealershipId
        ? { dealershipId: user.dealershipId }
        : {}),
      ...(query.oemId && { oemId: query.oemId }),
      ...(query.oemName && {
        oem: {
          name: { contains: query.oemName, mode: 'insensitive' },
        },
      }),
      ...(query.dealershipId && { dealershipId: query.dealershipId }),
      ...(query.userId && { userId: query.userId }),
      ...(query.username && {
        username: { contains: query.username, mode: 'insensitive' },
      }),
    };

    const [total, items] = await Promise.all([
      this.prisma.oEMConnection.count({ where }),
      this.prisma.oEMConnection.findMany({
        where,
        skip,
        take: validatedLimit,
        orderBy: {
          [sortBy]: sortOrder,
        },
        include: {
          user: true,
          oem: true,
          dealership: true,
        },
      }),
    ]);

    this.logger.debug(
      `Found ${total} OEM connections for dealership: ${user.dealershipId}`,
    );

    return {
      data: items.map(this.transformOemConnection),
      total,
      page: validatedPage,
      limit: validatedLimit,
    };
  }

  public async findOne(
    id: string,
    user: CurrentUserData,
  ): Promise<OEMConnection> {
    this.logger.debug(`Finding OEM connection with id: ${id}`);

    const oemConnection = await this.prisma.oEMConnection.findUnique({
      where: {
        id,
      },
      include: {
        user: true,
        oem: true,
        dealership: true,
      },
    });

    if (!oemConnection) {
      this.logger.debug(`OEM connection ${id} not found`);

      throw new NotFoundException(`OEM connection with ID ${id} not found`);
    }

    // Allow SUPER_ADMIN and STAFF_ADMIN to access all OEM connections
    const isAdmin =
      user.role.name === RoleName.DEALER_EDGE_SUPER_ADMIN ||
      user.role.name === RoleName.DEALER_EDGE_STAFF_USER;

    if (!isAdmin && oemConnection.dealership.id !== user.dealershipId) {
      this.logger.debug(
        `User ${user.id} does not have access to OEM connection ${id}`,
      );

      throw new ForbiddenException(
        'You do not have access to this OEM connection',
      );
    }

    return this.transformOemConnection(oemConnection);
  }

  public async update(
    id: string,
    updateOemConnectionDto: UpdateOemConnectionDto,
    user: CurrentUserData,
  ): Promise<OEMConnection> {
    this.logger.debug(`Updating OEM connection with id: ${id}`);

    await this.findOne(id, user);

    const updateData: Prisma.OEMConnectionUpdateInput = {
      ...(updateOemConnectionDto.oemId && {
        oemId: updateOemConnectionDto.oemId,
      }),
      ...(updateOemConnectionDto.dealershipId && {
        dealershipId: updateOemConnectionDto.dealershipId,
      }),
      ...(updateOemConnectionDto.username && {
        username: updateOemConnectionDto.username,
      }),
      ...(updateOemConnectionDto.password && {
        password: updateOemConnectionDto.password,
      }),
      ...(updateOemConnectionDto.metadata !== undefined && {
        metadata: updateOemConnectionDto.metadata 
          ? JSON.parse(JSON.stringify(updateOemConnectionDto.metadata))
          : [],
      }),
    };

    return this.prisma.oEMConnection.update({
      where: {
        id,
      },
      data: updateData,
      include: {
        user: true,
        oem: true,
        dealership: true,
      },
    });
  }

  public async remove(
    id: string,
    user: CurrentUserData,
  ): Promise<OEMConnection> {
    this.logger.debug(`Removing OEM connection with id: ${id}`);

    await this.findOne(id, user);

    return this.prisma.oEMConnection.delete({
      where: {
        id,
      },
      include: {
        user: true,
        oem: true,
        dealership: true,
      },
    });
  }

  private transformOemConnection(connection: any) {
    return {
      ...connection,
      oemName: connection.oem?.name || '',
      dealershipName: connection.dealership?.name || '',
    };
  }
}
