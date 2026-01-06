import { PaginatedResponseDto } from '@libs/common';
import { Public } from 'src/auth/decorators/public.decorator';

import {
  Body,
  Controller,
  Get,
  Logger,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';

import { RoleName } from '@prisma/client';

import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { DmsService } from './dms.service';
import { SupportedDmsResponseDto } from './dto/dms-response.dto';
import { FindAllDmsDto } from './dto/find-all-dms.dto';
import { UpdateDmsDto } from './dto/update-dms.dto';

@ApiTags('DMS')
@Controller('dms')
export class DmsController {
  private readonly logger = new Logger(DmsController.name);

  constructor(private readonly dmsService: DmsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Get all DMS' })
  @ApiQuery({ type: FindAllDmsDto })
  @ApiResponse({
    status: 200,
    description: 'Returns a paginated list of DMS',
    type: PaginatedResponseDto<SupportedDmsResponseDto>,
  })
  public async findAll(
    @Query() findAllDmsDto: FindAllDmsDto,
  ): Promise<PaginatedResponseDto<SupportedDmsResponseDto>> {
    this.logger.debug('Finding all DMS');

    return await this.dmsService.findAll(findAllDmsDto);
  }

  @Get(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dms:read')
  @ApiOperation({ summary: 'Get a DMS by id' })
  @ApiParam({ name: 'id', description: 'The id of the DMS' })
  @ApiResponse({
    status: 200,
    description: 'Returns the DMS',
    type: SupportedDmsResponseDto,
  })
  public async findOne(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SupportedDmsResponseDto> {
    this.logger.debug(`Finding DMS ${id}`);

    return await this.dmsService.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dms:update')
  @ApiOperation({ summary: 'Update a DMS' })
  @ApiParam({ name: 'id', description: 'The id of the DMS' })
  @ApiResponse({
    status: 200,
    description: 'Returns the updated DMS',
    type: SupportedDmsResponseDto,
  })
  public async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateDmsDto: UpdateDmsDto,
  ): Promise<SupportedDmsResponseDto> {
    this.logger.debug(`Updating DMS ${id}`);

    return await this.dmsService.update(id, updateDmsDto);
  }

  @Post(':id/integrate')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dms:update')
  @ApiOperation({ summary: 'Mark DMS as integrated' })
  @ApiParam({ name: 'id', description: 'The id of the DMS' })
  @ApiResponse({
    status: 200,
    description: 'Returns the updated DMS with integration enabled',
    type: SupportedDmsResponseDto,
  })
  public async markAsIntegrated(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SupportedDmsResponseDto> {
    this.logger.debug(`Marking DMS ${id} as integrated`);

    return await this.dmsService.update(id, { isIntegrated: true });
  }

  @Post(':id/unintegrate')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN)
  @RequirePermission('dms:update')
  @ApiOperation({ summary: 'Unmark DMS integration' })
  @ApiParam({ name: 'id', description: 'The id of the DMS' })
  @ApiResponse({
    status: 200,
    description: 'Returns the updated DMS with integration disabled',
    type: SupportedDmsResponseDto,
  })
  public async unmarkIntegration(
    @Param('id', ParseUUIDPipe) id: string,
  ): Promise<SupportedDmsResponseDto> {
    this.logger.debug(`Unmarking DMS ${id} integration`);

    return await this.dmsService.update(id, { isIntegrated: false });
  }
}
