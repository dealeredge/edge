import { Box, Typography } from "@mui/material";

interface DocumentationProps {
  claim: {
    customerConcern?: string;
    cause?: string;
    correction?: string;
  };
}

export const Documentation = ({ claim }: DocumentationProps) => {
  return (
    <Box>
      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Customer Concern
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          {claim.customerConcern ||
            "It is a long established fact that a reader will be distracted"}
        </Typography>
      </Box>

      <Box sx={{ mb: 3 }}>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Cause
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          {claim.cause ||
            "It is a long established fact that a reader will be distracted"}
        </Typography>
      </Box>

      <Box>
        <Typography variant="body2" color="text.secondary" gutterBottom>
          Correction
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 500 }}>
          {claim.correction ||
            "It is a long established fact that a reader will be distracted"}
        </Typography>
      </Box>
    </Box>
  );
};
