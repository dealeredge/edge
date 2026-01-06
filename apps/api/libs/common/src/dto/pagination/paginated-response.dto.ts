import { Type } from '@nestjs/common';
import { ApiExtraModels, ApiOkResponse, getSchemaPath } from '@nestjs/swagger';
import { ApiProperty } from '@nestjs/swagger';

export class PaginatedResponseDto<T> {
  @ApiProperty({ description: 'Array of items' })
  public data: T[];

  @ApiProperty({ description: 'Total number of items matching the filters' })
  public total: number;

  @ApiProperty({ description: 'Current page number (0-based)' })
  public page: number;

  @ApiProperty({ description: 'Number of items per page' })
  public limit: number;
}

export function createPaginatedResponseDto<T>(
  classRef: Type<T>,
): Type<PaginatedResponseDto<T>> {
  class PaginatedResponseClass implements PaginatedResponseDto<T> {
    @ApiProperty({
      type: 'array',
      items: { $ref: getSchemaPath(classRef) },
      description: 'Array of items',
    })
    public data: T[];

    @ApiProperty({ description: 'Total number of items matching the filters' })
    public total: number;

    @ApiProperty({ description: 'Current page number (0-based)' })
    public page: number;

    @ApiProperty({ description: 'Number of items per page' })
    public limit: number;
  }

  return PaginatedResponseClass as Type<PaginatedResponseDto<T>>;
}

export function ApiPaginatedResponse<T>(model: Type<T>) {
  return function (target: any, key: string, descriptor: PropertyDescriptor) {
    ApiExtraModels(model)(target, key, descriptor);

    ApiOkResponse({
      schema: {
        type: 'object',
        properties: {
          data: {
            type: 'array',
            items: { $ref: getSchemaPath(model) },
          },
          total: {
            type: 'number',
            description: 'Total number of items matching the filters',
          },
          page: {
            type: 'number',
            description: 'Current page number (0-based)',
          },
          limit: {
            type: 'number',
            description: 'Number of items per page',
          },
        },
      },
    })(target, key, descriptor);
  };
}
