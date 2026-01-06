import React from "react";

import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import EmailIcon from "@mui/icons-material/Email";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import MuiLink from "@mui/material/Link";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import { styles } from "./styles";

export interface RegisterSuccessProps {
  Link: any;
}

export const RegisterSuccess: React.FC<RegisterSuccessProps> = ({ Link }) => {
  return (
    <Stack spacing={4} sx={styles.container}>
      {/* Success Icon */}
      <Box sx={styles.iconContainer}>
        <CheckCircleIcon sx={styles.successIcon} />
      </Box>

      {/* Main Success Message */}
      <Stack spacing={2} sx={styles.messageContainer}>
        <Typography variant="h4" sx={styles.title}>
          Application Submitted Successfully!
        </Typography>
        <Typography variant="body1" sx={styles.subtitle}>
          Thank you for your interest in DealerEdge. Your application has been
          received and is being reviewed by our team.
        </Typography>
      </Stack>

      {/* Next Steps Section */}
      <Stack spacing={3} sx={styles.nextStepsContainer}>
        <Typography variant="h6" sx={styles.nextStepsTitle}>
          What happens next?
        </Typography>

        <Stack spacing={2}>
          <Box sx={styles.stepItem}>
            <EmailIcon sx={styles.stepIcon} />
            <Typography variant="body2" sx={styles.stepText}>
              You'll receive a confirmation email within the next few minutes
            </Typography>
          </Box>

          <Box sx={styles.stepItem}>
            <Box sx={styles.stepNumber}>2</Box>
            <Typography variant="body2" sx={styles.stepText}>
              Our team will review your application within 1-2 business days
            </Typography>
          </Box>

          <Box sx={styles.stepItem}>
            <Box sx={styles.stepNumber}>3</Box>
            <Typography variant="body2" sx={styles.stepText}>
              Once approved, you'll receive login credentials and setup
              instructions
            </Typography>
          </Box>
        </Stack>
      </Stack>

      {/* Actions */}
      <Stack spacing={2} sx={styles.actionsContainer}>
        <Button
          variant="contained"
          component={Link}
          to="/login"
          sx={styles.primaryButton}
          fullWidth
        >
          Continue to Sign In
        </Button>

        <Typography variant="body2" sx={styles.helpText}>
          Questions? Contact us at{" "}
          <MuiLink href="mailto:support@dealeredge.io" sx={styles.supportLink}>
            support@dealeredge.io
          </MuiLink>
        </Typography>
      </Stack>
    </Stack>
  );
};
