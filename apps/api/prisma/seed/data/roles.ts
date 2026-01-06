import { RoleName } from '@prisma/client';

// Define all possible actions and resources
export const ACTIONS = {
  CREATE: 'create',
  READ: 'read',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
} as const;

export const RESOURCES = {
  DEALERSHIPS: 'dealerships',
  USERS: 'users',
  CLAIMS: 'claims',
  COMMENTS: 'comments',
  ROLES: 'roles',
  OEMS: 'oems',
  OEM_CONNECTIONS: 'oem-connections',
  NOTIFICATIONS: 'notifications',
  DMS: 'dms',
  ANALYTICS: 'analytics',
} as const;

type Action = (typeof ACTIONS)[keyof typeof ACTIONS];
type Resource = (typeof RESOURCES)[keyof typeof RESOURCES];

// Simple permission builder class
export class PermissionBuilder {
  private permissions: Set<string> = new Set();

  // Add CRUD permissions (Create, Read, Update, Delete)
  addCrud(resource: Resource, scope?: string): this {
    this.permissions.add(
      scope ? `${resource}:create:${scope}` : `${resource}:create`,
    );
    this.permissions.add(
      scope ? `${resource}:read:${scope}` : `${resource}:read`,
    );
    this.permissions.add(
      scope ? `${resource}:update:${scope}` : `${resource}:update`,
    );
    this.permissions.add(
      scope ? `${resource}:delete:${scope}` : `${resource}:delete`,
    );
    return this;
  }

  // Add individual permissions
  addCreate(resource: Resource, scope?: string): this {
    this.permissions.add(
      scope ? `${resource}:create:${scope}` : `${resource}:create`,
    );
    return this;
  }

  addRead(resource: Resource, scope?: string): this {
    this.permissions.add(
      scope ? `${resource}:read:${scope}` : `${resource}:read`,
    );
    return this;
  }

  addUpdate(resource: Resource, scope?: string): this {
    this.permissions.add(
      scope ? `${resource}:update:${scope}` : `${resource}:update`,
    );
    return this;
  }

  addDelete(resource: Resource, scope?: string): this {
    this.permissions.add(
      scope ? `${resource}:delete:${scope}` : `${resource}:delete`,
    );
    return this;
  }

  addList(resource: Resource, scope?: string): this {
    this.permissions.add(
      scope ? `${resource}:list:${scope}` : `${resource}:list`,
    );
    return this;
  }

  // Add any custom permission
  addCustom(permission: string): this {
    this.permissions.add(permission);
    return this;
  }

  // Build the final permissions array
  build(): string[] {
    return Array.from(this.permissions).sort();
  }
}

// Role definitions using the simplified system
export interface SeedRole {
  name: RoleName;
  description: string;
  permissions: string[];
}

const roles: SeedRole[] = [
  {
    name: RoleName.DEALER_EDGE_SUPER_ADMIN,
    description: 'DealerEdge Super Administrator with full system access',
    permissions: new PermissionBuilder()
      .addCrud(RESOURCES.DEALERSHIPS)
      .addList(RESOURCES.DEALERSHIPS)
      .addCrud(RESOURCES.USERS)
      .addList(RESOURCES.USERS)
      .addRead(RESOURCES.USERS, 'own')
      .addUpdate(RESOURCES.USERS, 'own')
      .addDelete(RESOURCES.USERS, 'own')
      .addRead(RESOURCES.USERS, 'mentions')
      .addCrud(RESOURCES.CLAIMS)
      .addList(RESOURCES.CLAIMS)
      .addCrud(RESOURCES.COMMENTS)
      .addList(RESOURCES.COMMENTS)
      .addRead(RESOURCES.ROLES)
      .addUpdate(RESOURCES.ROLES)
      .addCreate(RESOURCES.OEMS)
      .addRead(RESOURCES.OEMS)
      .addList(RESOURCES.OEMS)
      .addUpdate(RESOURCES.OEMS)
      .addCrud(RESOURCES.OEM_CONNECTIONS)
      .addList(RESOURCES.OEM_CONNECTIONS)
      .addRead(RESOURCES.NOTIFICATIONS)
      .addList(RESOURCES.NOTIFICATIONS)
      .addUpdate(RESOURCES.NOTIFICATIONS)
      .addDelete(RESOURCES.NOTIFICATIONS)
      .addRead(RESOURCES.NOTIFICATIONS, 'settings')
      .addUpdate(RESOURCES.NOTIFICATIONS, 'settings')
      .addRead(RESOURCES.DMS)
      .addList(RESOURCES.DMS)
      .addUpdate(RESOURCES.DMS)
      .addRead(RESOURCES.ANALYTICS)
      .addList(RESOURCES.ANALYTICS)
      .build(),
  },
  {
    name: RoleName.DEALER_EDGE_STAFF_USER,
    description: 'DealerEdge Staff User with analyst profile access',
    permissions: new PermissionBuilder()
      .addRead(RESOURCES.OEM_CONNECTIONS)
      .addList(RESOURCES.OEM_CONNECTIONS)
      .addRead(RESOURCES.USERS, 'own')
      .addUpdate(RESOURCES.USERS, 'own')
      .addDelete(RESOURCES.USERS, 'own')
      .addRead(RESOURCES.USERS, 'mentions')
      .addRead(RESOURCES.NOTIFICATIONS)
      .addRead(RESOURCES.NOTIFICATIONS, 'settings')
      .addUpdate(RESOURCES.NOTIFICATIONS, 'settings')
      .addRead(RESOURCES.CLAIMS)
      .addList(RESOURCES.CLAIMS)
      .addUpdate(RESOURCES.CLAIMS)
      .addCrud(RESOURCES.COMMENTS)
      .addList(RESOURCES.COMMENTS)
      .addRead(RESOURCES.DEALERSHIPS)
      .addList(RESOURCES.DEALERSHIPS)
      .addRead(RESOURCES.OEMS)
      .addList(RESOURCES.OEMS)
      .addRead(RESOURCES.ANALYTICS)
      .addList(RESOURCES.ANALYTICS)
      .build(),
  },
  {
    name: RoleName.DEALERSHIP_OWNER,
    description: 'Dealership Owner with full dealership access',
    permissions: new PermissionBuilder()
      .addCrud(RESOURCES.USERS)
      .addList(RESOURCES.USERS)
      .addRead(RESOURCES.USERS, 'own')
      .addUpdate(RESOURCES.USERS, 'own')
      .addDelete(RESOURCES.USERS, 'own')
      .addRead(RESOURCES.USERS, 'mentions')
      .addCrud(RESOURCES.CLAIMS)
      .addList(RESOURCES.CLAIMS)
      .addCrud(RESOURCES.COMMENTS)
      .addList(RESOURCES.COMMENTS)
      .addRead(RESOURCES.NOTIFICATIONS)
      .addList(RESOURCES.NOTIFICATIONS)
      .addUpdate(RESOURCES.NOTIFICATIONS)
      .addDelete(RESOURCES.NOTIFICATIONS)
      .addRead(RESOURCES.NOTIFICATIONS, 'settings')
      .addUpdate(RESOURCES.NOTIFICATIONS, 'settings')
      .addRead(RESOURCES.ANALYTICS)
      .addList(RESOURCES.ANALYTICS)
      .build(),
  },
  {
    name: RoleName.DEALERSHIP_STAFF_USER,
    description: 'Dealership Staff User with limited access',
    permissions: new PermissionBuilder()
      .addRead(RESOURCES.USERS, 'own')
      .addUpdate(RESOURCES.USERS, 'own')
      .addRead(RESOURCES.USERS, 'mentions')
      .addCreate(RESOURCES.CLAIMS)
      .addRead(RESOURCES.CLAIMS)
      .addList(RESOURCES.CLAIMS)
      .addUpdate(RESOURCES.CLAIMS)
      .addCrud(RESOURCES.COMMENTS)
      .addList(RESOURCES.COMMENTS)
      .addRead(RESOURCES.NOTIFICATIONS)
      .addList(RESOURCES.NOTIFICATIONS)
      .addUpdate(RESOURCES.NOTIFICATIONS)
      .addRead(RESOURCES.NOTIFICATIONS, 'settings')
      .addUpdate(RESOURCES.NOTIFICATIONS, 'settings')
      .build(),
  },
];

export default roles;
