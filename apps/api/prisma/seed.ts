import * as bcrypt from 'bcrypt';

import { PrismaClient } from '@prisma/client';

import { dealerships, dms, oems, roles, users } from './seed/data';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

// Helper function to hash passwords
async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

// OEM-related functions
async function upsertOEMPortal(oemId: string, portalData: any) {
  const existingPortal = await prisma.oEMPortal.findFirst({
    where: { oemId },
  });

  const portalPayload = {
    name: portalData.name,
    internalName: portalData.internalName,
    description: portalData.description,
    baseUrl: portalData.baseUrl,
    authUrl: portalData.authUrl,
    claimsUrl: portalData.claimsUrl,
    isVPNRequired: portalData.isVPNRequired,
    isOTPRequired: portalData.isOTPRequired,
  };

  if (existingPortal) {
    await prisma.oEMPortal.update({
      where: { id: existingPortal.id },
      data: portalPayload,
    });
  } else {
    await prisma.oEMPortal.create({
      data: {
        ...portalPayload,
        oemId,
        createdBy: 'system',
      },
    });
  }
}

async function upsertOEM(oem: any): Promise<string> {
  const existingOem = await prisma.oEM.findFirst({
    where: { name: oem.name },
  });

  if (existingOem) {
    await prisma.oEM.update({
      where: { id: existingOem.id },
      data: {
        internalName: oem.internalName,
        description: oem.description,
      },
    });

    await upsertOEMPortal(existingOem.id, oem.portal);
    return existingOem.id;
  } else {
    const newOem = await prisma.oEM.create({
      data: {
        name: oem.name,
        internalName: oem.internalName,
        description: oem.description,
        createdBy: 'system',
        portal: {
          create: {
            name: oem.portal.name,
            internalName: oem.portal.internalName,
            description: oem.portal.description,
            baseUrl: oem.portal.baseUrl,
            authUrl: oem.portal.authUrl,
            claimsUrl: oem.portal.claimsUrl,
            isVPNRequired: oem.portal.isVPNRequired,
            isOTPRequired: oem.portal.isOTPRequired,
            createdBy: 'system',
          },
        },
      },
    });
    return newOem.id;
  }
}

async function seedOEMs(): Promise<Map<string, string>> {
  console.log('Creating OEMs...');
  const createdOEMs = new Map<string, string>();

  const oemPromises = oems.map(async (oem) => {
    const oemId = await upsertOEM(oem);
    return { name: oem.name, id: oemId };
  });

  const results = await Promise.all(oemPromises);
  results.forEach(({ name, id }) => {
    createdOEMs.set(name, id);
  });

  return createdOEMs;
}

// DMS-related functions
async function upsertDMS(dmsItem: any): Promise<string> {
  const existingDms = await prisma.dMS.findFirst({
    where: { name: dmsItem.name },
  });

  const dmsPayload = {
    name: dmsItem.name,
    internalName: dmsItem.internalName,
    description: dmsItem.description,
    isIntegrated: dmsItem.isIntegrated,
  };

  if (existingDms) {
    await prisma.dMS.update({
      where: { id: existingDms.id },
      data: dmsPayload,
    });
    return existingDms.id;
  } else {
    const newDms = await prisma.dMS.create({
      data: {
        ...dmsPayload,
        createdBy: 'system',
      },
    });
    return newDms.id;
  }
}

async function seedDMS(): Promise<Map<string, string>> {
  console.log('Creating DMS...');
  const createdDMS = new Map<string, string>();

  const dmsPromises = dms.map(async (dmsItem) => {
    const dmsId = await upsertDMS(dmsItem);
    return { name: dmsItem.name, id: dmsId };
  });

  const results = await Promise.all(dmsPromises);
  results.forEach(({ name, id }) => {
    createdDMS.set(name, id);
  });

  return createdDMS;
}

// Role-related functions
async function upsertRole(role: any): Promise<string> {
  const existingRole = await prisma.role.findFirst({
    where: { name: role.name },
  });

  if (existingRole) {
    await prisma.role.update({
      where: { id: existingRole.id },
      data: {
        description: role.description,
        permissions: role.permissions,
      },
    });
    return existingRole.id;
  } else {
    const newRole = await prisma.role.create({
      data: {
        name: role.name,
        description: role.description,
        permissions: role.permissions,
        createdBy: 'system',
      },
    });
    return newRole.id;
  }
}

async function seedRoles(): Promise<Map<string, string>> {
  console.log('Creating Roles...');
  const createdRoles = new Map<string, string>();

  const rolePromises = roles.map(async (role) => {
    const roleId = await upsertRole(role);
    return { name: role.name, id: roleId };
  });

  const results = await Promise.all(rolePromises);
  results.forEach(({ name, id }) => {
    createdRoles.set(name, id);
  });

  return createdRoles;
}

// Dealership-related functions
async function createDealershipOEMRelationships(
  dealershipId: string,
  oemNames: string[],
  createdOEMs: Map<string, string>,
) {
  const relationshipPromises = oemNames.map(async (oemName) => {
    const oemId = createdOEMs.get(oemName);
    if (!oemId) {
      throw new Error(`OEM ${oemName} not found`);
    }

    const existingRelationship = await prisma.dealershipOEM.findFirst({
      where: { dealershipId, oemId },
    });

    if (!existingRelationship) {
      await prisma.dealershipOEM.create({
        data: {
          dealershipId,
          oemId,
          createdBy: 'system',
        },
      });
    }
  });

  await Promise.all(relationshipPromises);
}

async function createDealershipDMSRelationship(
  dealershipId: string,
  dmsName: string,
  createdDMS: Map<string, string>,
) {
  const dmsId = createdDMS.get(dmsName);
  if (!dmsId) {
    throw new Error(`DMS ${dmsName} not found`);
  }

  const existingDMSRelationship = await prisma.dealershipDMS.findFirst({
    where: { dealershipId, supportedDMSId: dmsId },
  });

  if (!existingDMSRelationship) {
    await prisma.dealershipDMS.create({
      data: {
        dealershipId,
        supportedDMSId: dmsId,
        createdBy: 'system',
      },
    });
  }
}

async function upsertDealership(dealership: any): Promise<string> {
  const existingDealership = await prisma.dealership.findFirst({
    where: { name: dealership.name },
  });

  if (existingDealership) {
    await prisma.dealership.update({
      where: { id: existingDealership.id },
      data: {
        location: dealership.location,
        status: dealership.status,
      },
    });
    return existingDealership.id;
  } else {
    const newDealership = await prisma.dealership.create({
      data: {
        name: dealership.name,
        location: dealership.location,
        status: dealership.status,
        externalId: dealership.externalId,
        createdBy: 'system',
      },
    });
    return newDealership.id;
  }
}

async function seedDealerships(
  createdOEMs: Map<string, string>,
  createdDMS: Map<string, string>,
): Promise<Map<string, string>> {
  console.log('Creating Dealerships...');
  const createdDealerships = new Map<string, string>();

  // First, create all dealerships in parallel
  const dealershipPromises = dealerships.map(async (dealership) => {
    const dealershipId = await upsertDealership(dealership);
    return { name: dealership.name, id: dealershipId, dealership };
  });

  const dealershipResults = await Promise.all(dealershipPromises);

  // Populate the map
  dealershipResults.forEach(({ name, id }) => {
    createdDealerships.set(name, id);
  });

  // Then create all relationships in parallel
  const relationshipPromises = dealershipResults.map(
    async ({ id, dealership }) => {
      await Promise.all([
        createDealershipOEMRelationships(id, dealership.oemNames, createdOEMs),
        createDealershipDMSRelationship(id, dealership.dmsName, createdDMS),
      ]);
    },
  );

  await Promise.all(relationshipPromises);

  return createdDealerships;
}

// User-related functions
async function getDealershipId(
  dealershipName?: string,
): Promise<string | undefined> {
  if (!dealershipName) return undefined;

  const dealership = await prisma.dealership.findFirst({
    where: { name: dealershipName },
  });

  if (!dealership) {
    throw new Error(`Dealership ${dealershipName} not found`);
  }

  return dealership.id;
}

async function upsertUser(
  user: any,
  createdRoles: Map<string, string>,
): Promise<string> {
  const existingUser = await prisma.user.findFirst({
    where: { email: user.email },
  });

  const roleId = createdRoles.get(user.roleName);
  if (!roleId) {
    throw new Error(`Role ${user.roleName} not found`);
  }

  const hashedPassword = user.password
    ? await hashPassword(user.password)
    : undefined;

  const dealershipId = await getDealershipId(user.dealershipName);

  const userPayload = {
    firstName: user.firstName,
    lastName: user.lastName,
    phoneNumber: user.phoneNumber,
    roleId,
    dealershipId,
    status: user.status,
    password: hashedPassword,
  };

  if (existingUser) {
    await prisma.user.update({
      where: { id: existingUser.id },
      data: userPayload,
    });
    return existingUser.id;
  } else {
    const newUser = await prisma.user.create({
      data: {
        ...userPayload,
        email: user.email,
        createdBy: 'system',
      },
    });
    return newUser.id;
  }
}

async function seedUsers(
  createdRoles: Map<string, string>,
): Promise<Map<string, string>> {
  console.log('Creating Users...');
  const createdUsers = new Map<string, string>();

  const userPromises = users.map(async (user) => {
    const userId = await upsertUser(user, createdRoles);
    return { email: user.email, id: userId };
  });

  const results = await Promise.all(userPromises);
  results.forEach(({ email, id }) => {
    createdUsers.set(email, id);
  });

  return createdUsers;
}

// Main seeding function
async function main() {
  console.log('Starting seeding...');

  try {
    // Seed in dependency order
    const createdOEMs = await seedOEMs();
    const createdDMS = await seedDMS();
    const createdRoles = await seedRoles();
    const createdUsers = await seedUsers(createdRoles);

    console.log('Seeding finished successfully.');
    console.log(
      `Created/Updated: ${createdOEMs.size} OEMs, ${createdDMS.size} DMS, ${createdRoles.size} Roles, ${createdUsers.size} Users`,
    );
  } catch (error) {
    console.error('Seeding failed:', error);
    throw error;
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
