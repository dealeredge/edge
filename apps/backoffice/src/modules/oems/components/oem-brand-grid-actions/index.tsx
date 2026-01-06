import { Box } from "@mui/material";

import { OEMBrandActions } from "../oem-brand-actions";

import { OEMBrandData } from "@/types";

interface OEMBrandGridActionsProps {
  id: string;
  isIntegrated: boolean;
  onSuccess: () => void;
  oemBrandName: string;
  oemBrandData: OEMBrandData;
}

export const OEMBrandGridActions = ({
  id,
  isIntegrated,
  onSuccess,
  oemBrandName,
  oemBrandData,
}: OEMBrandGridActionsProps) => {
  return (
    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
      <OEMBrandActions
        id={id}
        isIntegrated={isIntegrated}
        onSuccess={onSuccess}
        oemBrandName={oemBrandName}
        oemBrandData={oemBrandData}
      />
    </Box>
  );
};
