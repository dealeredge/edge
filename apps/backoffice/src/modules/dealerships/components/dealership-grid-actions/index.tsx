import { Box } from "@mui/material";

import { DealershipStatus } from "@/types/dealership";

import { DealershipActions } from "../dealership-actions/index";

interface DealershipGridActionsProps {
  id: string;
  status: DealershipStatus;
  onSuccess: () => void;
  dealershipName: string;
}

export const DealershipGridActions = ({
  id,
  status,
  onSuccess,
  dealershipName,
}: DealershipGridActionsProps) => {
  return (
    <Box sx={{ display: "flex", gap: 1, justifyContent: "flex-end" }}>
      <DealershipActions
        id={id}
        status={status}
        onSuccess={onSuccess}
        dealershipName={dealershipName}
      />
    </Box>
  );
};
