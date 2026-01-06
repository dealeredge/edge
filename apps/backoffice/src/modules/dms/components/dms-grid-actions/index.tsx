import { Box } from "@mui/material";

import { DMSActions } from "../dms-actions";

interface DMSGridActionsProps {
  id: string;
  isIntegrated: boolean;
  onSuccess: () => void;
  dmsName: string;
}

export const DMSGridActions = ({
  id,
  isIntegrated,
  onSuccess,
  dmsName,
}: DMSGridActionsProps) => {
  return (
    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
      <DMSActions
        id={id}
        isIntegrated={isIntegrated}
        onSuccess={onSuccess}
        dmsName={dmsName}
      />
    </Box>
  );
};
