import { DealershipStatus } from '@prisma/client';

import { SeedDealership } from '../types';

const dealerships: SeedDealership[] = [
  // Auto/Mate DMS Dealership
  {
    name: 'Auto/Mate Motors',
    location: '123 Main St, Downtown',
    oemNames: [
      'Ford',
      'Chrysler',
      'Chevrolet',
      'Cadillac',
      'Kia',
      'Hyundai',
      'Mercedes',
      'BMW',
    ],
    dmsName: 'Auto/Mate',
    status: DealershipStatus.APPROVED,
  },
  // Autosoft-GO DMS Dealership
  {
    name: 'Autosoft-GO Center',
    location: '456 West Ave, Westside',
    oemNames: [
      'Ford',
      'Chrysler',
      'Chevrolet',
      'Cadillac',
      'Kia',
      'Hyundai',
      'Mercedes',
      'BMW',
    ],
    dmsName: 'Autosoft-GO',
    status: DealershipStatus.APPROVED,
  },
  // CDK DMS Dealership
  {
    name: 'CDK Automotive Group',
    location: '789 East Blvd, Eastside',
    oemNames: [
      'Ford',
      'Chrysler',
      'Chevrolet',
      'Cadillac',
      'Kia',
      'Hyundai',
      'Mercedes',
      'BMW',
    ],
    dmsName: 'CDK',
    status: DealershipStatus.APPROVED,
  },
  // DealerTrack DMS Dealership
  {
    name: 'DealerTrack Motors',
    location: '321 North Rd, Northside',
    externalId: 'ZE|ZE7',
    oemNames: [
      'Ford',
      'Chrysler',
      'Chevrolet',
      'Cadillac',
      'Kia',
      'Hyundai',
      'Mercedes',
      'BMW',
    ],
    dmsName: 'DealerTrack',
    status: DealershipStatus.APPROVED,
  },
  // Dominion DMS Dealership
  {
    name: 'Dominion Auto Center',
    location: '654 South St, Southside',
    oemNames: [
      'Ford',
      'Chrysler',
      'Chevrolet',
      'Cadillac',
      'Kia',
      'Hyundai',
      'Mercedes',
      'BMW',
    ],
    dmsName: 'Dominion',
    status: DealershipStatus.APPROVED,
  },
  // PBS DMS Dealership
  {
    name: 'PBS Automotive',
    location: '987 Central Ave, Central District',
    oemNames: [
      'Ford',
      'Chrysler',
      'Chevrolet',
      'Cadillac',
      'Kia',
      'Hyundai',
      'Mercedes',
      'BMW',
    ],
    dmsName: 'PBS',
    status: DealershipStatus.APPROVED,
  },
  // Quorum DMS Dealership
  {
    name: 'Quorum Motors',
    location: '147 Business Blvd, Business District',
    oemNames: [
      'Ford',
      'Chrysler',
      'Chevrolet',
      'Cadillac',
      'Kia',
      'Hyundai',
      'Mercedes',
      'BMW',
    ],
    dmsName: 'Quorum',
    status: DealershipStatus.APPROVED,
  },
  // Tekion DMS Dealership
  {
    name: 'Tekion Auto Group',
    location: '258 Innovation Dr, Tech District',
    oemNames: [
      'Ford',
      'Chrysler',
      'Chevrolet',
      'Cadillac',
      'Kia',
      'Hyundai',
      'Mercedes',
      'BMW',
    ],
    dmsName: 'Tekion',
    status: DealershipStatus.APPROVED,
  },
];

export default dealerships;
