import { PaginationDto } from '@libs/common';

export class FindAllCommentsDto extends PaginationDto {
  // No additional filters needed for now, just pagination
  // Comments will be filtered by claimId from the route parameter
}