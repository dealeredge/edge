export enum DMSFields {
  ID = "id",
  NAME = "name",
  INTERNAL_NAME = "internalName",
  DESCRIPTION = "description",
  IS_INTEGRATED = "isIntegrated",
  CREATED_AT = "createdAt",
  UPDATED_AT = "updatedAt",
  CREATED_BY = "createdBy",
}

export const DMSHeaders = {
  [DMSFields.NAME]: "Name",
  [DMSFields.INTERNAL_NAME]: "Internal Name",
  [DMSFields.DESCRIPTION]: "Description",
  [DMSFields.IS_INTEGRATED]: "Integration Status",
  [DMSFields.CREATED_AT]: "Created",
  [DMSFields.UPDATED_AT]: "Updated",
  [DMSFields.CREATED_BY]: "Created By",
};
