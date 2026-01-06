export enum DealershipFields {
  ID = "id",
  NAME = "name",
  DMS = "dms",
  OEM_BRANDS = "oemBrands",
  LOCATION = "location",
  CONTACT = "contact",
  CREATED_AT = "createdAt",
  STATUS = "status",
  OEMS = "oems",
  ADMIN_USER = "adminUser",
}

export const DealershipHeaders = {
  [DealershipFields.NAME]: "Name",
  [DealershipFields.DMS]: "DMS",
  [DealershipFields.OEM_BRANDS]: "OEM Brands",
  [DealershipFields.LOCATION]: "Location",
  [DealershipFields.CONTACT]: "Contact",
  [DealershipFields.CREATED_AT]: "Created",
  [DealershipFields.STATUS]: "Status",
  [DealershipFields.OEMS]: "OEMs",
  [DealershipFields.ADMIN_USER]: "Contact",
};
