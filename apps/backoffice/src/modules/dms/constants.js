export var DMSFields;
(function (DMSFields) {
    DMSFields["ID"] = "id";
    DMSFields["NAME"] = "name";
    DMSFields["INTERNAL_NAME"] = "internalName";
    DMSFields["DESCRIPTION"] = "description";
    DMSFields["IS_INTEGRATED"] = "isIntegrated";
    DMSFields["CREATED_AT"] = "createdAt";
    DMSFields["UPDATED_AT"] = "updatedAt";
    DMSFields["CREATED_BY"] = "createdBy";
})(DMSFields || (DMSFields = {}));
export const DMSHeaders = {
    [DMSFields.NAME]: "Name",
    [DMSFields.INTERNAL_NAME]: "Internal Name",
    [DMSFields.DESCRIPTION]: "Description",
    [DMSFields.IS_INTEGRATED]: "Integration Status",
    [DMSFields.CREATED_AT]: "Created",
    [DMSFields.UPDATED_AT]: "Updated",
    [DMSFields.CREATED_BY]: "Created By",
};
