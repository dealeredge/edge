export enum OEMBrandFields {
  ID = "id",
  NAME = "name",
  INTERNAL_NAME = "internalName",
  DESCRIPTION = "description",
  IS_INTEGRATED = "isIntegrated",
  CREATED_AT = "createdAt",
  UPDATED_AT = "updatedAt",
  CREATED_BY = "createdBy",
  PORTAL = "portal",
}

export const OEMBrandHeaders = {
  [OEMBrandFields.NAME]: "Name",
  [OEMBrandFields.INTERNAL_NAME]: "Internal Name",
  [OEMBrandFields.DESCRIPTION]: "Description",
  [OEMBrandFields.IS_INTEGRATED]: "Integration Status",
  [OEMBrandFields.CREATED_AT]: "Created",
  [OEMBrandFields.UPDATED_AT]: "Updated",
  [OEMBrandFields.CREATED_BY]: "Created By",
  [OEMBrandFields.PORTAL]: "Portal",
};
