import { Test, TestingModule } from '@nestjs/testing';
import { getQueueToken } from '@nestjs/bull';
import * as fs from 'fs';
import * as path from 'path';

import { MotiveRetailService, RepairOrder } from '@libs/motive-retail';
import { PrismaService } from '@libs/prisma';

import { ClaimsProcessor } from './claims.processor';
import { CLAIMS_QUEUE } from './constants';

// Helper to load sample RO data
const loadSampleRO = (filename: string): RepairOrder[] => {
  const filePath = path.join(__dirname, 'samples', filename);
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
};

describe('ClaimsProcessor', () => {
  let processor: ClaimsProcessor;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClaimsProcessor,
        {
          provide: PrismaService,
          useValue: {
            claim: {
              findMany: jest.fn(),
              createMany: jest.fn(),
              update: jest.fn(),
            },
            dealership: {
              findUnique: jest.fn(),
            },
            oEM: {
              findUnique: jest.fn(),
              create: jest.fn(),
            },
            $transaction: jest.fn((fn) =>
              fn({
                oEM: {
                  findUnique: jest.fn(),
                  create: jest.fn(),
                },
                claim: {
                  createMany: jest.fn().mockResolvedValue({ count: 1 }),
                  update: jest.fn(),
                },
              }),
            ),
          },
        },
        {
          provide: MotiveRetailService,
          useValue: {
            getRepairOrders: jest.fn(),
            getRepairOrderByNumber: jest.fn(),
          },
        },
        {
          provide: getQueueToken(CLAIMS_QUEUE),
          useValue: {
            add: jest.fn(),
          },
        },
      ],
    }).compile();

    processor = module.get<ClaimsProcessor>(ClaimsProcessor);
  });

  it('should be defined', () => {
    expect(processor).toBeDefined();
  });

  describe('calculateTotalAmount', () => {
    // Access private method for testing using bracket notation
    const calculateTotalAmount = (
      proc: ClaimsProcessor,
      repairOrder: RepairOrder,
    ): number => {
      return (proc as any).calculateTotalAmount(repairOrder);
    };

    describe('sample data tests', () => {
      it('should calculate warranty amount from sample 6021457 (parts only)', () => {
        // Sample 6021457 has: OIL 5W40, ListPrice: $9.18, qty: 1
        const sampleData = loadSampleRO('6021457.json');
        const repairOrder = sampleData[0] as RepairOrder;
        const amount = calculateTotalAmount(processor, repairOrder);

        // Expected: ListPrice ($9.18) * quantity (1) = $9.18
        expect(amount).toBeCloseTo(9.18, 2);
      });

      it('should calculate warranty amount from sample 6021300 (parts with labor)', () => {
        // Sample 6021300 has:
        // - FILTER ENGINE OIL, ListPrice: $0.01, qty: 1
        // - Labor with "Actual Retail Amount": $0.01 (priceCode: "Other" - not captured)
        const sampleData = loadSampleRO('6021300.json');
        const repairOrder = sampleData[0] as RepairOrder;
        const amount = calculateTotalAmount(processor, repairOrder);

        // Expected: Parts ListPrice ($0.01) * qty (1) = $0.01
        // Note: Labor pricing uses priceCode "Other" which isn't captured by TotalPrice/Labor
        expect(amount).toBeCloseTo(0.01, 2);
      });
    });

    describe('edge cases', () => {
      it('should return 0 for repair order with no jobs', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-001',
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBe(0);
      });

      it('should return 0 for repair order with empty jobs array', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-002',
          job: [],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBe(0);
      });

      it('should return 0 for repair order with non-warranty jobs only', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-003',
          job: [
            {
              jobNumber: 1,
              jobType: 'CustomerPay',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 2,
                  pricing: [{ priceCode: 'UnitCost', chargeAmount: 50.0 }],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBe(0); // Should not include CustomerPay jobs
      });

      it('should handle null jobs in array', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-004',
          job: [
            null as any,
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 1,
                  pricing: [{ priceCode: 'UnitCost', chargeAmount: 25.0 }],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBeCloseTo(25.0, 2);
      });
    });

    describe('parts pricing', () => {
      it('should calculate parts using UnitCost when ListPrice not available', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-005',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 3,
                  pricing: [{ priceCode: 'UnitCost', chargeAmount: 15.0 }],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Expected: UnitCost ($15) * qty (3) = $45
        expect(amount).toBeCloseTo(45.0, 2);
      });

      it('should prefer ListPrice over UnitCost', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-006',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 2,
                  pricing: [
                    { priceCode: 'UnitCost', chargeAmount: 10.0 },
                    // ListPrice is not in type but exists in API data
                    { priceCode: 'ListPrice' as any, chargeAmount: 15.0 },
                  ],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Expected: ListPrice ($15) * qty (2) = $30
        expect(amount).toBeCloseTo(30.0, 2);
      });

      it('should return 0 for parts with no pricing', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-007',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 5,
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBe(0);
      });

      it('should return 0 for parts with no quantity', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-008',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  pricing: [{ priceCode: 'UnitCost', chargeAmount: 50.0 }],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBe(0);
      });
    });

    describe('labor pricing', () => {
      it('should calculate labor using TotalPrice', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-009',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceLabor: [
                {
                  laborOperationId: 'LABOR-001',
                  pricing: [{ priceCode: 'TotalPrice', chargeAmount: 125.0 }],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBeCloseTo(125.0, 2);
      });

      it('should use Labor priceCode when TotalPrice not available', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-010',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceLabor: [
                {
                  laborOperationId: 'LABOR-001',
                  pricing: [{ priceCode: 'Labor', chargeAmount: 95.0 }],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBeCloseTo(95.0, 2);
      });

      it('should calculate labor from rate * hours when no TotalPrice or Labor', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-011',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceLabor: [
                {
                  laborOperationId: 'LABOR-001',
                  laborRateAmount: 85.0,
                  laborActualHoursNumeric: 2.5,
                  pricing: [], // No TotalPrice or Labor pricing
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Expected: rate ($85) * hours (2.5) = $212.50
        expect(amount).toBeCloseTo(212.5, 2);
      });

      it('should prefer TotalPrice over rate * hours calculation', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-012',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceLabor: [
                {
                  laborOperationId: 'LABOR-001',
                  laborRateAmount: 85.0,
                  laborActualHoursNumeric: 2.5,
                  pricing: [{ priceCode: 'TotalPrice', chargeAmount: 150.0 }],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Should use TotalPrice ($150), not rate * hours ($212.50)
        expect(amount).toBeCloseTo(150.0, 2);
      });
    });

    describe('sublet pricing', () => {
      it('should include sublet costs from warranty jobs', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-013',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 1,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 25.0 },
                  ],
                },
              ],
              serviceLabor: [
                {
                  laborOperationId: 'LABOR-001',
                  pricing: [{ priceCode: 'TotalPrice', chargeAmount: 100.0 }],
                  sublet: [
                    {
                      subletCode: 'SUB-001',
                      pricing: [
                        { priceCode: 'TotalPrice', chargeAmount: 75.0 },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Expected: Parts ($25) + Labor ($100) + Sublet ($75) = $200
        expect(amount).toBeCloseTo(200.0, 2);
      });

      it('should handle multiple sublets', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-014',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceLabor: [
                {
                  laborOperationId: 'LABOR-001',
                  pricing: [],
                  sublet: [
                    {
                      subletCode: 'SUB-001',
                      pricing: [
                        { priceCode: 'TotalPrice', chargeAmount: 50.0 },
                      ],
                    },
                    {
                      subletCode: 'SUB-002',
                      pricing: [
                        { priceCode: 'TotalPrice', chargeAmount: 30.0 },
                      ],
                    },
                  ],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Expected: Sublet1 ($50) + Sublet2 ($30) = $80
        expect(amount).toBeCloseTo(80.0, 2);
      });
    });

    describe('multiple jobs', () => {
      it('should sum multiple warranty jobs', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-015',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 1,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 50.0 },
                  ],
                },
              ],
            },
            {
              jobNumber: 2,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-002',
                  itemQuantity: 2,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 30.0 },
                  ],
                },
              ],
            },
            {
              jobNumber: 3,
              jobType: 'CustomerPay', // Should be excluded
              serviceParts: [
                {
                  partId: 'PART-003',
                  itemQuantity: 1,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 100.0 },
                  ],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Expected: Job 1 ($50) + Job 2 ($30 * 2 = $60) = $110 (Job 3 excluded)
        expect(amount).toBeCloseTo(110.0, 2);
      });

      it('should handle mixed job types', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-016',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 1,
                  pricing: [{ priceCode: 'UnitCost', chargeAmount: 20.0 }],
                },
              ],
            },
            {
              jobNumber: 2,
              jobType: 'Internal',
              serviceParts: [
                {
                  partId: 'PART-002',
                  itemQuantity: 1,
                  pricing: [{ priceCode: 'UnitCost', chargeAmount: 15.0 }],
                },
              ],
            },
            {
              jobNumber: 3,
              jobType: 'Campaign',
              serviceParts: [
                {
                  partId: 'PART-003',
                  itemQuantity: 1,
                  pricing: [{ priceCode: 'UnitCost', chargeAmount: 25.0 }],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Only Warranty job should be included
        expect(amount).toBeCloseTo(20.0, 2);
      });
    });

    describe('jobType normalization', () => {
      it('should handle case-insensitive jobType matching (uppercase)', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-017',
          job: [
            {
              jobNumber: 1,
              jobType: 'WARRANTY' as any, // Uppercase
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 1,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 25.0 },
                  ],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBeCloseTo(25.0, 2);
      });

      it('should handle case-insensitive jobType matching (mixed case)', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-018',
          job: [
            {
              jobNumber: 1,
              jobType: 'WaRrAnTy' as any, // Mixed case
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 1,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 35.0 },
                  ],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBeCloseTo(35.0, 2);
      });

      it('should handle jobType with trailing spaces', () => {
        // Sample data has "jobStatusCode": "Completed " (with trailing space)
        // Similar issue might occur with jobType
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-019',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty ' as any, // Trailing space
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 1,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 45.0 },
                  ],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBeCloseTo(45.0, 2);
      });

      it('should handle jobType with leading spaces', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-020',
          job: [
            {
              jobNumber: 1,
              jobType: ' Warranty' as any, // Leading space
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 1,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 55.0 },
                  ],
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        expect(amount).toBeCloseTo(55.0, 2);
      });
    });

    describe('comprehensive scenarios', () => {
      it('should calculate complete warranty job with parts, labor, and sublet', () => {
        const repairOrder: RepairOrder = {
          repairOrderNumber: 'TEST-021',
          job: [
            {
              jobNumber: 1,
              jobType: 'Warranty',
              serviceParts: [
                {
                  partId: 'PART-001',
                  itemQuantity: 2,
                  pricing: [
                    { priceCode: 'ListPrice' as any, chargeAmount: 50.0 },
                  ],
                },
                {
                  partId: 'PART-002',
                  itemQuantity: 1,
                  pricing: [{ priceCode: 'UnitCost', chargeAmount: 30.0 }],
                },
              ],
              serviceLabor: [
                {
                  laborOperationId: 'LABOR-001',
                  pricing: [{ priceCode: 'TotalPrice', chargeAmount: 150.0 }],
                  sublet: [
                    {
                      subletCode: 'SUB-001',
                      pricing: [
                        { priceCode: 'TotalPrice', chargeAmount: 75.0 },
                      ],
                    },
                  ],
                },
                {
                  laborOperationId: 'LABOR-002',
                  laborRateAmount: 80.0,
                  laborActualHoursNumeric: 1.5,
                  pricing: [], // Will use rate * hours
                },
              ],
            },
          ],
        };
        const amount = calculateTotalAmount(processor, repairOrder);
        // Parts: PART-001 ($50 * 2 = $100) + PART-002 ($30 * 1 = $30) = $130
        // Labor: LABOR-001 ($150) + LABOR-002 ($80 * 1.5 = $120) = $270
        // Sublet: SUB-001 ($75)
        // Total: $130 + $270 + $75 = $475
        expect(amount).toBeCloseTo(475.0, 2);
      });
    });
  });
});
