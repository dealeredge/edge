import { Typography } from "@mui/material";

import { styles } from "./styles";

import { format } from "date-fns";

interface CreatedAtProps {
  value: string;
}

export const CreatedAt = ({ value }: CreatedAtProps): JSX.Element => {
  if (!value) return null;

  return (
    <Typography variant="body2" sx={styles.container}>
      {format(new Date(value), "MM/dd/yyyy")}
    </Typography>
  );
};
