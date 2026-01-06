import { UseGuards } from '@nestjs/common';
import { DealershipAccessGuard } from '../guards/dealership-access.guard';

/**
 * Decorator to require dealership access validation.
 * Ensures users can only access their own dealership data (except admin users).
 *
 * Usage:
 * @RequireDealershipAccess()
 * public async someMethod(@Param('dealershipId') dealershipId: string) { ... }
 */
export const RequireDealershipAccess = () => UseGuards(DealershipAccessGuard);