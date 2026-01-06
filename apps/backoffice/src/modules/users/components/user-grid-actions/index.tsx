import { Box } from "@mui/material";

import { UserStatus } from "../status-chip";
import { UserActions } from "../user-actions";

interface UserGridActionsProps {
  id: string;
  status: UserStatus;
  onSuccess: () => void;
  userName: string;
}

export const UserGridActions = ({
  id,
  status,
  onSuccess,
  userName,
}: UserGridActionsProps) => {
  return (
    <Box
      sx={{
        display: "flex",
        gap: 1,
        alignItems: "center",
        justifyContent: "flex-end",
        height: "100%",
        width: "100%",
      }}
    >
      <UserActions
        id={id}
        status={status}
        onSuccess={onSuccess}
        userName={userName}
      />
    </Box>
  );
};
