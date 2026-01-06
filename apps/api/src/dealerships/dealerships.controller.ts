import { ApiPaginatedResponse, PaginatedResponseDto } from '@libs/common';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Logger,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { RoleName } from '@prisma/client';

import {
  CurrentUser,
  CurrentUserData,
} from '../auth/decorators/current-user.decorator';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { DealershipsService } from './dealerships.service';
import { ApproveDealershipDto } from './dto/approve-dealership.dto';
import { CreateDealershipDto } from './dto/create-dealership.dto';
import { DealershipResponseDto } from './dto/dealership-response.dto';
import { FindAllDealershipsDto } from './dto/find-all-dealerships.dto';
import { UpdateDealershipDto } from './dto/update-dealership.dto';

@ApiTags('Dealerships')
@ApiBearerAuth()
@Controller('dealerships')
export class DealershipsController {
  private readonly logger = new Logger(DealershipsController.name);

  constructor(private readonly dealershipsService: DealershipsService) {}

  @Post()
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dealerships:create')
  @ApiOperation({
    summary: 'Create a new dealership',
    description:
      'Creates a new dealership with the provided information. Requires SUPER_ADMIN role.',
  })
  @ApiResponse({
    status: 201,
    description: 'Dealership created successfully',
    type: DealershipResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data provided',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  public async create(
    @Body() createDealershipDto: CreateDealershipDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Creating dealership for user: ${user.id}`);

    const response = await this.dealershipsService.create(
      createDealershipDto,
      user,
    );

    this.logger.debug(`Successfully created dealership for user: ${user.id}`);

    return response;
  }

  @Get()
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALER_EDGE_STAFF_USER)
  @RequirePermission('dealerships:read')
  @ApiOperation({
    summary: 'Get all dealerships with filters and pagination',
    description:
      'Retrieves a paginated list of dealerships based on provided filters.',
  })
  @ApiQuery({ type: FindAllDealershipsDto })
  @ApiPaginatedResponse(DealershipResponseDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async findAll(
    @Query() query: FindAllDealershipsDto,
  ): Promise<PaginatedResponseDto<DealershipResponseDto>> {
    this.logger.debug('Finding all dealerships');

    const response = await this.dealershipsService.findAll(query);

    this.logger.debug(`Found ${response.total} dealerships`);

    return response;
  }

  @Get(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALER_EDGE_STAFF_USER)
  @RequirePermission('dealerships:read')
  @ApiOperation({
    summary: 'Get a dealership by ID',
    description:
      'Retrieves detailed information about a specific dealership by its ID.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the dealership',
    type: 'string',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the requested dealership',
    type: DealershipResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  public async findOne(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Finding dealership ${id} for user: ${user.id}`);

    const response = await this.dealershipsService.findOne(id, user);

    this.logger.debug(`Found dealership ${id} for user: ${user.id}`);

    return response;
  }

  @Patch(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dealerships:update')
  @ApiOperation({
    summary: 'Update a dealership',
    description:
      'Updates an existing dealership with the provided information. Requires SUPER_ADMIN role.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the dealership to update',
    type: 'string',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Dealership updated successfully',
    type: DealershipResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input data provided',
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  public async update(
    @Param('id') id: string,
    @Body() updateDealershipDto: UpdateDealershipDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Updating dealership ${id} for user: ${user.id}`);

    const response = await this.dealershipsService.update(
      id,
      updateDealershipDto,
      user,
    );

    this.logger.debug(
      `Successfully updated dealership ${id} for user: ${user.id}`,
    );

    return response;
  }

  @Patch(':id/approve')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dealerships:update')
  @ApiOperation({
    summary: 'Approve a dealership',
    description:
      'Approves a specific dealership and sets its external ID. Requires SUPER_ADMIN role.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Dealership approved successfully.',
    type: DealershipResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Dealership not found.',
  })
  public async approve(
    @Param('id') id: string,
    @Body() approveDto: ApproveDealershipDto,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Approving dealership ${id}`);

    const response = await this.dealershipsService.approve(id, approveDto);

    this.logger.debug(`Successfully approved dealership ${id}`);

    return response;
  }

  @Patch(':id/block')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dealerships:update')
  @ApiOperation({
    summary: 'Block a dealership',
    description: 'Blocks a specific dealership. Requires SUPER_ADMIN role.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Dealership blocked successfully.',
    type: DealershipResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Dealership not found.',
  })
  public async block(@Param('id') id: string): Promise<DealershipResponseDto> {
    this.logger.debug(`Blocking dealership ${id}`);

    const response = await this.dealershipsService.block(id);

    this.logger.debug(`Successfully blocked dealership ${id}`);

    return response;
  }

  @Patch(':id/unblock')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dealerships:update')
  @ApiOperation({
    summary: 'Unblock a dealership',
    description:
      'Unblocks a specific dealership and sends reactivation email. Requires SUPER_ADMIN role.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Dealership unblocked successfully.',
    type: DealershipResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Dealership not found.',
  })
  public async unblock(
    @Param('id') id: string,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Unblocking dealership ${id}`);

    const response = await this.dealershipsService.unblock(id);

    this.logger.debug(`Successfully unblocked dealership ${id}`);

    return response;
  }

  @Patch(':id/reject')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dealerships:update')
  @ApiOperation({
    summary: 'Reject a dealership',
    description: 'Rejects a specific dealership. Requires SUPER_ADMIN role.',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Dealership rejected successfully.',
    type: DealershipResponseDto,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Dealership not found.',
  })
  public async reject(@Param('id') id: string): Promise<DealershipResponseDto> {
    this.logger.debug(`Rejecting dealership ${id}`);

    const response = await this.dealershipsService.reject(id);

    this.logger.debug(`Successfully rejected dealership ${id}`);

    return response;
  }

  @Patch(':id/invite')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dealerships:update')
  @ApiOperation({
    summary: 'Resend dealership activation email',
    description: 'Resends the activation email to the dealership admin user.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the dealership',
    type: 'string',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Activation email resent successfully',
    type: DealershipResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  public async resendInvite(
    @Param('id') id: string,
  ): Promise<DealershipResponseDto> {
    this.logger.debug(`Resending activation email for dealership ${id}`);

    const response = await this.dealershipsService.resendInvite(id);

    this.logger.debug(
      `Successfully resent activation email for dealership ${id}`,
    );

    return response;
  }

  @Delete(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dealerships:delete')
  @ApiOperation({
    summary: 'Delete a dealership',
    description: 'Permanently deletes a dealership. Requires SUPER_ADMIN role.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the dealership to delete',
    type: 'string',
    format: 'uuid',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Dealership deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Dealership not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions',
  })
  public async remove(
    @Param('id') id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<void> {
    this.logger.debug(`Removing dealership ${id} for user: ${user.id}`);

    await this.dealershipsService.remove(id, user);

    this.logger.debug(
      `Successfully removed dealership ${id} for user: ${user.id}`,
    );
  }
}
