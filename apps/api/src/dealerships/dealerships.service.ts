import { PaginatedResponseDto } from '@libs/common';
import { PrismaService } from '@libs/prisma';

import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

import { DealershipStatus, Prisma, RoleName, UserStatus } from '@prisma/client';

import { AuthService } from '../auth/auth.service';
import { CurrentUserData } from '../auth/decorators/current-user.decorator';
import { MailService } from '../mail/mail.service';
import { ApproveDealershipDto } from './dto/approve-dealership.dto';
import { CreateDealershipDto } from './dto/create-dealership.dto';
import { DealershipResponseDto } from './dto/dealership-response.dto';
import { FindAllDealershipsDto } from './dto/find-all-dealerships.dto';
import { UpdateDealershipDto } from './dto/update-dealership.dto';

type DealershipWithRelations = Prisma.DealershipGetPayload<{
  include: {
    users: {
      include: {
        role: true;
      };
    };
    oems: {
      include: {
        oem: true;
      };
    };
    supportedDMS: {
      include: {
        supportedDMS: {
          select: {
            id: true;
            name: true;
          };
        };
      };
    };
  };
}>;

@Injectable()
export class DealershipsService {
  private readonly logger = new Logger(DealershipsService.name);
  private readonly DEFAULT_PAGE = 1;
  private readonly DEFAULT_LIMIT = 10;
  private readonly MAX_LIMIT = 100;

  constructor(
    private readonly prisma: PrismaService,
    private readonly mailService: MailService,
    private readonly configService: ConfigService,
    private readonly authService: AuthService,
  ) {}

  private async findDealershipWithRelations(
    id: string,
  ): Promise<DealershipWithRelations> {
    const dealership = await this.prisma.dealership.findFirst({
      where: { id },
      include: {
        users: {
          include: {
            role: true,
          },
        },
        oems: {
          include: {
            oem: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!dealership) {
      throw new NotFoundException(`Dealership with ID ${id} not found`);
    }

    return dealership;
  }

  private mapToDealershipResponseDto(
    dealership: DealershipWithRelations,
  ): DealershipResponseDto {
    const primaryDMS = dealership.supportedDMS[0]?.supportedDMS;
    const adminUser = dealership.users.find(
      (u) => u.role.name === RoleName.DEALERSHIP_OWNER,
    );

    return {
      id: dealership.id,
      externalId: dealership.externalId,
      name: dealership.name,
      location: dealership.location,
      status: dealership.status,
      createdAt: dealership.createdAt,
      updatedAt: dealership.updatedAt,
      createdBy: dealership.createdBy,
      dmsId: primaryDMS?.id || null,
      dms: primaryDMS
        ? {
            id: primaryDMS.id,
            name: primaryDMS.name,
          }
        : null,
      monthlyProcessedWarrantyClaims: dealership.monthlyProcessedWarrantyClaims,
      oems: dealership.oems.map((dealerOem) => ({
        id: dealerOem.oem.id,
        name: dealerOem.oem.name,
        internalName: dealerOem.oem.internalName,
        description: dealerOem.oem.description,
      })),
      adminUser: adminUser
        ? {
            id: adminUser.id,
            email: adminUser.email,
            phoneNumber: adminUser.phoneNumber || undefined,
            firstName: adminUser.firstName,
            lastName: adminUser.lastName,
          }
        : undefined,
    };
  }

  public async create(
    createDealershipDto: CreateDealershipDto,
    user: CurrentUserData,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(
      `Creating dealership for user: ${user.id} with data: ${JSON.stringify(
        createDealershipDto,
      )}`,
    );

    const existingDealership = await this.prisma.dealership.findFirst({
      where: {
        name: createDealershipDto.name,
      },
    });

    if (existingDealership) {
      throw new ConflictException('Dealership name already exists');
    }

    // Get the dealership owner role
    const dealershipOwnerRole = await this.prisma.role.findFirst({
      where: {
        name: RoleName.DEALERSHIP_OWNER,
      },
    });

    if (!dealershipOwnerRole) {
      throw new Error('Dealership owner role not found');
    }

    const dealership = await this.prisma.dealership.create({
      data: {
        name: createDealershipDto.name,
        location: createDealershipDto.location,
        status: createDealershipDto.status,
        monthlyProcessedWarrantyClaims:
          createDealershipDto.monthlyProcessedWarrantyClaims,
        oems: {
          create: createDealershipDto.oemIds.map((oemId) => ({
            oemId,
            createdBy: user.id,
          })),
        },
        ...(createDealershipDto.dmsId && {
          supportedDMS: {
            create: {
              supportedDMSId: createDealershipDto.dmsId,
              createdBy: user.id,
            },
          },
        }),
        ...(createDealershipDto.adminUser &&
          createDealershipDto.adminUser.email && {
            users: {
              create: {
                email: createDealershipDto.adminUser.email,
                firstName: createDealershipDto.adminUser.firstName || '',
                lastName: createDealershipDto.adminUser.lastName || '',
                phoneNumber: createDealershipDto.adminUser.phone,
                roleId: dealershipOwnerRole.id,
                status: UserStatus.PENDING,
                createdBy: user.id,
              },
            },
          }),
        createdBy: user.id,
      },
      include: {
        oems: {
          include: {
            oem: true,
          },
        },
        users: {
          include: {
            role: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    this.logger.debug(`Dealership ${dealership.id} created successfully`);

    return this.mapToDealershipResponseDto(
      dealership as DealershipWithRelations,
    );
  }

  public async findAll(
    query: FindAllDealershipsDto,
  ): Promise<PaginatedResponseDto<DealershipResponseDto>> {
    this.logger.debug('Finding all dealerships');

    const skip = query.page * query.limit;

    const [data, total] = await Promise.all([
      this.prisma.dealership.findMany({
        skip,
        take: query.limit,
        where: {
          ...(query.name && {
            name: {
              contains: query.name,
              mode: 'insensitive',
            },
          }),
          ...(query.address && {
            location: {
              contains: query.address,
              mode: 'insensitive',
            },
          }),
          ...(query.city && {
            city: {
              contains: query.city,
              mode: 'insensitive',
            },
          }),
          ...(query.state && {
            state: {
              contains: query.state,
              mode: 'insensitive',
            },
          }),
          ...(query.zipCode && {
            zipCode: query.zipCode,
          }),
          ...(query.phoneNumber && {
            phoneNumber: query.phoneNumber,
          }),
          ...(query.isActive !== undefined && {
            status: query.isActive
              ? DealershipStatus.APPROVED
              : DealershipStatus.REJECTED,
          }),
          ...(query.status && {
            status: query.status,
          }),
        },
        orderBy: {
          [query.sortBy]: query.sortOrder,
        },
        include: {
          oems: {
            include: {
              oem: true,
            },
          },
          users: {
            include: {
              role: true,
            },
          },
          supportedDMS: {
            include: {
              supportedDMS: {
                select: {
                  id: true,
                  name: true,
                },
              },
            },
          },
        },
      }),
      this.prisma.dealership.count({
        where: {
          ...(query.name && {
            name: {
              contains: query.name,
              mode: 'insensitive',
            },
          }),
          ...(query.address && {
            location: {
              contains: query.address,
              mode: 'insensitive',
            },
          }),
          ...(query.city && {
            city: {
              contains: query.city,
              mode: 'insensitive',
            },
          }),
          ...(query.state && {
            state: {
              contains: query.state,
              mode: 'insensitive',
            },
          }),
          ...(query.zipCode && {
            zipCode: query.zipCode,
          }),
          ...(query.phoneNumber && {
            phoneNumber: query.phoneNumber,
          }),
          ...(query.isActive !== undefined && {
            status: query.isActive
              ? DealershipStatus.APPROVED
              : DealershipStatus.REJECTED,
          }),
        },
      }),
    ]);

    this.logger.debug(`Found ${total} dealerships`);

    return {
      data: data.map((dealership) =>
        this.mapToDealershipResponseDto(dealership),
      ),
      total,
      page: query.page,
      limit: query.limit,
    };
  }

  public async findOne(
    id: string,
    user: CurrentUserData,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Finding dealership with id: ${id}`);

    // For regular admins, ensure they have access to the dealership
    if (
      user.role.name !== RoleName.DEALER_EDGE_SUPER_ADMIN &&
      !user.dealershipId
    ) {
      throw new UnauthorizedException(
        'User is not associated with a dealership',
      );
    }

    const dealership = await this.findDealershipWithRelations(id);

    // For regular admins, ensure they can only access their own dealership
    if (
      user.role.name !== RoleName.DEALER_EDGE_SUPER_ADMIN &&
      dealership.id !== user.dealershipId
    ) {
      throw new UnauthorizedException('User cannot access this dealership');
    }

    return this.mapToDealershipResponseDto(dealership);
  }

  public async update(
    id: string,
    updateDealershipDto: UpdateDealershipDto,
    user: CurrentUserData,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Updating dealership ${id} for user: ${user.id}`);

    // For regular admins, ensure they have access to the dealership
    if (
      user.role.name !== RoleName.DEALER_EDGE_SUPER_ADMIN &&
      !user.dealershipId
    ) {
      throw new UnauthorizedException(
        'User is not associated with a dealership',
      );
    }

    // For regular admins, ensure they can only access their own dealership
    if (
      user.role.name !== RoleName.DEALER_EDGE_SUPER_ADMIN &&
      id !== user.dealershipId
    ) {
      throw new UnauthorizedException('User cannot access this dealership');
    }

    const dealership = await this.findDealershipWithRelations(id);

    // If oemIds are provided, update the OEM relationships
    if (updateDealershipDto.oemIds) {
      // Delete existing OEM relationships
      await this.prisma.dealershipOEM.deleteMany({
        where: {
          dealershipId: dealership.id,
        },
      });

      // Create new OEM relationships
      await this.prisma.dealershipOEM.createMany({
        data: updateDealershipDto.oemIds.map((oemId) => ({
          dealershipId: dealership.id,
          oemId,
          createdBy: user.id,
        })),
      });
    }

    // Update admin user information if provided
    if (updateDealershipDto.adminUser) {
      const adminUser = dealership.users.find(
        (u) => u.role.name === RoleName.DEALERSHIP_OWNER,
      );

      if (adminUser) {
        await this.prisma.user.update({
          where: {
            id: adminUser.id,
          },
          data: {
            ...(updateDealershipDto.adminUser.firstName && {
              firstName: updateDealershipDto.adminUser.firstName,
            }),
            ...(updateDealershipDto.adminUser.lastName && {
              lastName: updateDealershipDto.adminUser.lastName,
            }),
            ...(updateDealershipDto.adminUser.phone && {
              phoneNumber: updateDealershipDto.adminUser.phone,
            }),
          },
        });
      }
    }

    const updatedDealership = await this.prisma.dealership.update({
      where: {
        id: dealership.id,
      },
      data: {
        name: updateDealershipDto.name,
        location: updateDealershipDto.location,
      },
      include: {
        oems: {
          include: {
            oem: true,
          },
        },
        users: {
          include: {
            role: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    return this.mapToDealershipResponseDto(updatedDealership);
  }

  public async approve(
    id: string,
    approveDto: ApproveDealershipDto,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Approving dealership ${id}`);

    // Check if externalId is already in use
    const existingDealership = await this.prisma.dealership.findFirst({
      where: {
        externalId: approveDto.externalId,
        id: {
          not: id,
        }, // Exclude current dealership
      },
    });

    if (existingDealership) {
      this.logger.debug(
        `External ID ${approveDto.externalId} is already in use by dealership ${existingDealership.id}`,
      );

      throw new ConflictException(
        'External ID is already in use by another dealership',
      );
    }

    const dealership = await this.prisma.dealership.findUnique({
      where: {
        id,
      },
      include: {
        users: {
          include: {
            role: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!dealership) {
      this.logger.debug(`Dealership ${id} not found`);

      throw new NotFoundException(`Dealership with ID ${id} not found`);
    }

    const updatedDealership = await this.prisma.dealership.update({
      where: {
        id,
      },
      data: {
        status: DealershipStatus.APPROVED,
        externalId: approveDto.externalId,
      },
      include: {
        oems: {
          include: {
            oem: true,
          },
        },
        users: {
          include: {
            role: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    const frontendUrl = this.configService.getOrThrow<string>('FRONTEND_URL');
    const adminUser = dealership.users.find(
      (u) => u.role.name === RoleName.DEALERSHIP_OWNER,
    );

    if (adminUser) {
      const setupToken = await this.authService.generateSetupToken(
        adminUser.id,
      );

      await this.mailService.sendDealershipActivationEmail({
        to: adminUser.email,
        firstName: adminUser.firstName,
        dealershipName: dealership.name,
        setupPasswordUrl: `${frontendUrl}/update-password?token=${setupToken}&isFirstLogin=true`,
      });
    }

    this.logger.debug(`Successfully approved dealership ${id}`);

    return this.mapToDealershipResponseDto(updatedDealership);
  }

  public async block(id: string): Promise<DealershipResponseDto> {
    this.logger.debug(`Blocking dealership ${id}`);

    const dealership = await this.prisma.dealership.findUnique({
      where: {
        id,
      },
      include: {
        oems: {
          include: {
            oem: true,
          },
        },
        users: {
          include: {
            role: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    if (!dealership) {
      this.logger.debug(`Dealership ${id} not found`);

      throw new NotFoundException(`Dealership with ID ${id} not found`);
    }

    const updatedDealership = await this.prisma.dealership.update({
      where: {
        id,
      },
      data: {
        status: DealershipStatus.BLOCKED,
      },
      include: {
        oems: {
          include: {
            oem: true,
          },
        },
        users: {
          include: {
            role: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    this.logger.debug(`Successfully blocked dealership ${id}`);

    return this.mapToDealershipResponseDto(updatedDealership);
  }

  public async unblock(id: string): Promise<DealershipResponseDto> {
    this.logger.debug(`Unblocking dealership ${id}`);

    const dealership = await this.findDealershipWithRelations(id);

    const updatedDealership = await this.prisma.dealership.update({
      where: {
        id,
      },
      data: {
        status: DealershipStatus.APPROVED,
      },
      include: {
        oems: {
          include: {
            oem: true,
          },
        },
        users: {
          include: {
            role: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    const adminUser = dealership.users.find(
      (u) => u.role.name === RoleName.DEALERSHIP_OWNER,
    );

    if (adminUser) {
      await this.mailService.sendDealershipReactivationEmail({
        to: adminUser.email,
        firstName: adminUser.firstName,
        dealershipName: dealership.name,
      });
    }

    return this.mapToDealershipResponseDto(updatedDealership);
  }

  public async reject(id: string): Promise<DealershipResponseDto> {
    this.logger.debug(`Rejecting dealership ${id}`);

    const dealership = await this.findDealershipWithRelations(id);

    if (dealership.status !== DealershipStatus.PENDING_APPROVAL) {
      this.logger.debug(
        `Dealership ${id} cannot be rejected. Current status: ${dealership.status}`,
      );

      throw new ConflictException(
        'Dealership can only be rejected when in PENDING_APPROVAL status',
      );
    }

    const updatedDealership = await this.prisma.dealership.update({
      where: {
        id,
      },
      data: {
        status: DealershipStatus.REJECTED,
      },
      include: {
        oems: {
          include: {
            oem: true,
          },
        },
        users: {
          include: {
            role: true,
          },
        },
        supportedDMS: {
          include: {
            supportedDMS: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
      },
    });

    this.logger.debug(`Dealership ${id} rejected successfully`);

    return this.mapToDealershipResponseDto(updatedDealership);
  }

  public async remove(id: string, user: CurrentUserData): Promise<void> {
    this.logger.debug(`Removing dealership with id: ${id}`);

    const dealership = await this.findOne(id, user);

    if (!dealership) {
      this.logger.debug(`Dealership ${id} not found`);

      throw new NotFoundException(`Dealership with ID ${id} not found`);
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.oEMConnection.deleteMany({
        where: {
          dealershipId: id,
        },
      });

      await tx.dealershipOEM.deleteMany({
        where: {
          dealershipId: id,
        },
      });

      await tx.dealershipDMS.deleteMany({
        where: {
          dealershipId: id,
        },
      });

      await tx.claim.deleteMany({
        where: {
          dealershipId: id,
        },
      });

      // First delete notifications associated with dealership users
      await tx.notification.deleteMany({
        where: {
          user: {
            dealershipId: id,
          },
        },
      });

      // Delete user settings
      await tx.userSettings.deleteMany({
        where: {
          user: {
            dealershipId: id,
          },
        },
      });

      // Then delete the users
      await tx.user.deleteMany({
        where: {
          dealershipId: id,
        },
      });

      await tx.dealership.delete({
        where: {
          id,
        },
      });
    });

    this.logger.debug(
      `Dealership ${id} and all related records removed successfully`,
    );
  }

  public async resendInvite(id: string): Promise<DealershipResponseDto> {
    this.logger.debug(`Resending activation email for dealership ${id}`);

    const dealership = await this.findDealershipWithRelations(id);

    const adminUser = dealership.users?.find(
      (u) => u.role.name === RoleName.DEALERSHIP_OWNER,
    );

    if (!adminUser) {
      this.logger.debug(`No admin user found for dealership ${id}`);

      throw new NotFoundException('Dealership admin user not found');
    }

    // Generate a new setup token
    const setupToken = await this.authService.generateSetupToken(adminUser.id);

    // Construct the setup password URL
    const setupPasswordUrl = `${this.configService.get('FRONTEND_URL')}/setup-password?token=${setupToken}&isFirstLogin=true`;

    // Send the activation email
    await this.mailService.sendDealershipActivationEmail({
      to: adminUser.email,
      firstName: adminUser.firstName,
      dealershipName: dealership.name,
      setupPasswordUrl,
    });

    this.logger.debug(
      `Successfully resent activation email for dealership ${id}`,
    );

    return this.mapToDealershipResponseDto(dealership);
  }
}
