import { ApiPaginatedResponse, PaginatedResponseDto } from '@libs/common';

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Logger,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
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

import { OEMConnection, RoleName } from '@prisma/client';

import {
  CurrentUser,
  CurrentUserData,
} from '../auth/decorators/current-user.decorator';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateOemConnectionDto } from './dto/create-oem-connection.dto';
import { FindAllOemConnectionsDto } from './dto/find-all-oem-connections.dto';
import { OEMConnectionDto } from './dto/oem-connection.dto';
import { UpdateOemConnectionDto } from './dto/update-oem-connection.dto';
import { OemConnectionsService } from './oem-connections.service';

@ApiTags('OEM Connections')
@ApiBearerAuth()
@Controller('oem-connections')
export class OemConnectionsController {
  private readonly logger = new Logger(OemConnectionsController.name);

  constructor(private readonly oemConnectionsService: OemConnectionsService) {}

  @Post()
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('oem-connections:create')
  @ApiOperation({
    summary: 'Create a new OEM connection',
    description:
      'Creates a new connection between an OEM and a dealership with the specified credentials.',
  })
  @ApiResponse({
    status: 201,
    description: 'The OEM connection has been successfully created.',
    type: OEMConnectionDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - Invalid input data.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions.',
  })
  public async create(
    @Body() createOemConnectionDto: CreateOemConnectionDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OEMConnection> {
    this.logger.debug(`Creating OEM connection for user: ${user.id}`);

    const response = await this.oemConnectionsService.create(
      createOemConnectionDto,
      user,
    );

    this.logger.debug(
      `Successfully created OEM connection ${response.id} for user: ${user.id}`,
    );

    return response;
  }

  @Get()
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('oem-connections:read')
  @ApiOperation({
    summary: 'Get all OEM connections with filters and pagination',
    description:
      'Retrieves a paginated list of OEM connections based on provided filters.',
  })
  @ApiQuery({ type: FindAllOemConnectionsDto })
  @ApiPaginatedResponse(OEMConnectionDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async findAll(
    @Query() query: FindAllOemConnectionsDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<PaginatedResponseDto<OEMConnection>> {
    return this.oemConnectionsService.findAll(query, user);
  }

  @Get(':id')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALER_EDGE_STAFF_USER,
  )
  @RequirePermission('oem-connections:read')
  @ApiOperation({
    summary: 'Get an OEM connection by ID',
    description:
      'Retrieves detailed information about a specific OEM connection using its unique identifier.',
  })
  @ApiParam({
    name: 'id',
    description: 'The UUID of the OEM connection',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Returns the requested OEM connection.',
    type: OEMConnectionDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions.',
  })
  @ApiResponse({ status: 404, description: 'OEM connection not found.' })
  public async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OEMConnection> {
    this.logger.debug(`Getting OEM connection ${id} for user: ${user.id}`);

    const response = await this.oemConnectionsService.findOne(id, user);

    this.logger.debug(`Found OEM connection ${id} for user: ${user.id}`);

    return response;
  }

  @Put(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('oem-connections:update')
  @ApiOperation({
    summary: 'Update an OEM connection',
    description:
      'Updates the details of an existing OEM connection. All fields are optional and only provided fields will be updated.',
  })
  @ApiParam({
    name: 'id',
    description: 'The UUID of the OEM connection to update',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'The OEM connection has been successfully updated.',
    type: OEMConnectionDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions.',
  })
  @ApiResponse({ status: 404, description: 'OEM connection not found.' })
  public async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateOemConnectionDto: UpdateOemConnectionDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OEMConnection> {
    this.logger.debug(`Updating OEM connection ${id} for user: ${user.id}`);

    const response = await this.oemConnectionsService.update(
      id,
      updateOemConnectionDto,
      user,
    );

    this.logger.debug(
      `Successfully updated OEM connection ${id} for user: ${user.id}`,
    );

    return response;
  }

  @Delete(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('oem-connections:delete')
  @ApiOperation({
    summary: 'Delete an OEM connection',
    description: 'Permanently removes an OEM connection from the system.',
  })
  @ApiParam({
    name: 'id',
    description: 'The UUID of the OEM connection to delete',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'The OEM connection has been successfully deleted.',
    type: OEMConnectionDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - Invalid or missing authentication token.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - Insufficient permissions.',
  })
  @ApiResponse({ status: 404, description: 'OEM connection not found.' })
  public async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OEMConnection> {
    this.logger.debug(`Removing OEM connection ${id} for user: ${user.id}`);

    const response = await this.oemConnectionsService.remove(id, user);

    this.logger.debug(
      `Successfully removed OEM connection ${id} for user: ${user.id}`,
    );

    return response;
  }
}
