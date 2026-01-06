import { ApiPaginatedResponse, PaginatedResponseDto } from '@libs/common';

import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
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

import { Role, RoleName } from '@prisma/client';

import { RequirePermission } from '../auth/decorators/require-permission.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { FindAllRolesDto } from './dto/find-all-roles.dto';
import { RoleResponseDto } from './dto/role-response.dto';
import { UpdateRoleDto } from './dto/update-role.dto';
import { RolesService } from './roles.service';

@ApiTags('Roles')
@ApiBearerAuth()
@Controller('roles')
export class RolesController {
  constructor(private readonly rolesService: RolesService) {}

  @Get()
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('roles:read')
  @ApiOperation({
    summary: 'Get all roles with filters and pagination',
    description:
      'Retrieves a paginated list of roles based on provided filters.',
  })
  @ApiQuery({ type: FindAllRolesDto })
  @ApiPaginatedResponse(RoleResponseDto)
  @ApiResponse({
    status: HttpStatus.UNAUTHORIZED,
    description: 'User is not authenticated.',
  })
  @ApiResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'User does not have required permissions.',
  })
  public async findAll(
    @Query() query: FindAllRolesDto,
  ): Promise<PaginatedResponseDto<Role>> {
    return this.rolesService.findAll(query);
  }

  @Get(':id')
  @Roles(
    RoleName.DEALER_EDGE_SUPER_ADMIN,
    RoleName.DEALERSHIP_OWNER,
    RoleName.DEALERSHIP_STAFF_USER,
  )
  @RequirePermission('roles:read')
  @ApiOperation({
    summary: 'Get a role by id',
    description: 'Retrieves a specific role by its unique identifier',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The unique identifier of the role',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully retrieved the role',
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User is not authenticated',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User does not have required permissions',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  public async findOne(@Param('id', ParseUUIDPipe) id: string): Promise<Role> {
    return await this.rolesService.findOne(id);
  }

  @Patch(':id')
  @Roles(RoleName.DEALER_EDGE_SUPER_ADMIN, RoleName.DEALERSHIP_OWNER)
  @RequirePermission('roles:update')
  @ApiOperation({
    summary: 'Update a role',
    description: 'Updates an existing role with the provided data',
  })
  @ApiParam({
    name: 'id',
    type: 'string',
    format: 'uuid',
    description: 'The unique identifier of the role to update',
  })
  @ApiResponse({
    status: 200,
    description: 'Successfully updated the role',
    type: RoleResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized - User is not authenticated',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden - User does not have required permissions',
  })
  @ApiResponse({
    status: 404,
    description: 'Role not found',
  })
  @ApiResponse({
    status: 400,
    description: 'Bad Request - Invalid input data',
  })
  public async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateRoleDto: UpdateRoleDto,
  ): Promise<Role> {
    return await this.rolesService.update(id, updateRoleDto);
  }
}
