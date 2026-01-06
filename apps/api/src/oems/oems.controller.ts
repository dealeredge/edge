import { ApiPaginatedResponse, PaginatedResponseDto } from '@libs/common';
import { Public } from 'src/auth/decorators/public.decorator';

import {
  Body,
  Controller,
  Get,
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

import { OEM, RoleName } from '@prisma/client';

import {
  CurrentUser,
  CurrentUserData,
} from '../auth/decorators/current-user.decorator';
import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { CreateOemDto } from './dto/create-oem.dto';
import { FindAllOemsDto } from './dto/find-all-oems.dto';
import { OemResponseDto } from './dto/oem-response.dto';
import { UpdateOemDto } from './dto/update-oem.dto';
import { OemsService } from './oems.service';

@ApiTags('OEMs')
@ApiBearerAuth()
@Controller('oems')
export class OemsController {
  private readonly logger = new Logger(OemsController.name);

  constructor(private readonly oemsService: OemsService) {}

  @Public()
  @Get()
  @ApiOperation({
    summary: 'Get all OEMs with filters and pagination',
    description:
      'Retrieves a paginated list of OEMs based on provided filters.',
  })
  @ApiQuery({
    type: FindAllOemsDto,
  })
  @ApiPaginatedResponse(OemResponseDto)
  public async findAll(
    @Query() query: FindAllOemsDto,
  ): Promise<PaginatedResponseDto<OemResponseDto>> {
    return await this.oemsService.findAll(query);
  }

  @Post()
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('oems:create')
  @ApiOperation({
    summary: 'Create a new OEM with portal information',
    description:
      'Creates a new OEM brand with its corresponding portal information.',
  })
  @ApiResponse({
    status: 201,
    description: 'The OEM has been successfully created.',
    type: OemResponseDto,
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
  @ApiResponse({
    status: 409,
    description:
      'Conflict - OEM or portal with the same internal name already exists.',
  })
  public async create(
    @Body() createOemDto: CreateOemDto,
    @CurrentUser() user: CurrentUserData,
  ): Promise<OEM> {
    this.logger.debug(`Creating OEM for user: ${user.id}`);

    const response = await this.oemsService.create(createOemDto, user.id);

    this.logger.debug(
      `Successfully created OEM ${response.id} for user: ${user.id}`,
    );

    return response;
  }

  @Get(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('oems:read')
  @ApiOperation({
    summary: 'Get an OEM by ID',
    description:
      'Retrieves detailed information about a specific OEM using its unique identifier.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the OEM',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved the OEM details',
    type: OemResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Not Found - OEM with the specified ID does not exist',
  })
  public async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<OemResponseDto> {
    this.logger.debug(`Getting OEM ${id}`);

    const response = await this.oemsService.findOne(id);

    this.logger.debug(`Found OEM ${id}`);

    return response;
  }

  @Put(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('oems:update')
  @ApiOperation({
    summary: 'Update an OEM',
    description:
      'Updates the details of an existing OEM including its portal configuration. Only available to SUPER_ADMIN users.',
  })
  @ApiParam({
    name: 'id',
    description: 'The unique identifier of the OEM to update',
    type: 'string',
    format: 'uuid',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully updated the OEM',
    type: OemResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User is not authenticated',
  })
  @ApiResponse({
    status: 404,
    description: 'Not Found - OEM with the specified ID does not exist',
  })
  @ApiResponse({
    status: 409,
    description:
      'Conflict - OEM or portal with the same internal name already exists',
  })
  public async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateOemDto: UpdateOemDto,
  ): Promise<OEM> {
    this.logger.debug(`Updating OEM ${id}`);

    const response = await this.oemsService.update(id, updateOemDto);

    this.logger.debug(`Successfully updated OEM ${id}`);

    return response;
  }

  @Post(':id/integrate')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('oems:update')
  @ApiOperation({ summary: 'Mark OEM as integrated' })
  @ApiParam({ name: 'id', description: 'The id of the OEM' })
  @ApiResponse({
    status: 200,
    description: 'Returns the updated OEM with integration enabled',
    type: OemResponseDto,
  })
  public async markAsIntegrated(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<OEM> {
    this.logger.debug(`Marking OEM ${id} as integrated`);

    return await this.oemsService.update(id, { isIntegrated: true });
  }

  @Post(':id/unintegrate')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('oems:update')
  @ApiOperation({ summary: 'Unmark OEM integration' })
  @ApiParam({ name: 'id', description: 'The id of the OEM' })
  @ApiResponse({
    status: 200,
    description: 'Returns the updated OEM with integration disabled',
    type: OemResponseDto,
  })
  public async unmarkIntegration(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<OEM> {
    this.logger.debug(`Unmarking OEM ${id} integration`);

    return await this.oemsService.update(id, { isIntegrated: false });
  }
}
