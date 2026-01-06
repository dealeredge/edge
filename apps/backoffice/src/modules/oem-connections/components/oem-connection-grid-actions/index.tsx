import { Box } from "@mui/material";

import { OemConnectionActions } from "../oem-connection-actions";

interface OemConnectionGridActionsProps {
  id: string;
  onSuccess: () => void;
  connection: any;
}

export const OemConnectionGridActions = ({
  id,
  onSuccess,
  connection,
}: OemConnectionGridActionsProps) => {
  return (
    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
      <OemConnectionActions
        id={id}
        onSuccess={onSuccess}
        connection={connection}
      />
    </Box>
  );
};
