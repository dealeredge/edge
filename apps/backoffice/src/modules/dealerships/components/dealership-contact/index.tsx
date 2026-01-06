import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import EmailIcon from "@mui/icons-material/Email";
import PhoneIcon from "@mui/icons-material/Phone";
import { Box, IconButton, Stack, Typography, Tooltip } from "@mui/material";

import { useNotification } from "@refinedev/core";

import { AdminUser } from "@/types/dealership";

interface DealershipContactProps {
  value: AdminUser | null;
}

export const DealershipContact = ({ value }: DealershipContactProps) => {
  const { open: openNotification } = useNotification();

  if (!value) return <>-</>;

  const handleCopyContact = () => {
    const contactInfo = `${value.firstName} ${value.lastName}${value.email ? `\nEmail: ${value.email}` : ""}${value.phoneNumber ? `\nPhone: ${value.phoneNumber}` : ""}`;

    navigator.clipboard.writeText(contactInfo).then(() => {
      openNotification?.({
        type: "success",
        message: "Contact information copied",
        description:
          "The admin's contact information has been copied to your clipboard",
      });
    });
  };

  return (
    <Box
      sx={{
        width: "100%",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        minWidth: 0, // This prevents flex items from overflowing
      }}
    >
      <Typography
        variant="body2"
        sx={{
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
          flex: 1,
        }}
      >
        {`${value.firstName} ${value.lastName}`}
      </Typography>
      <Stack
        direction="row"
        spacing={0.5}
        sx={{
          ml: 1,
          flexShrink: 0, // Prevents the buttons from shrinking
        }}
      >
        {value.email && (
          <Tooltip title="Send email to administrator" arrow>
            <IconButton
              size="small"
              component="a"
              href={`mailto:${value.email}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Email ${value.firstName} ${value.lastName}`}
            >
              <EmailIcon fontSize="small" color="action" />
            </IconButton>
          </Tooltip>
        )}
        {value.phoneNumber && (
          <Tooltip title="Call administrator" arrow>
            <IconButton
              size="small"
              component="a"
              href={`tel:${value.phoneNumber}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Call ${value.firstName} ${value.lastName}`}
            >
              <PhoneIcon fontSize="small" color="action" />
            </IconButton>
          </Tooltip>
        )}
        <Tooltip title="Copy contact information" arrow>
          <IconButton
            size="small"
            onClick={handleCopyContact}
            aria-label={`Copy contact information for ${value.firstName} ${value.lastName}`}
          >
            <ContentCopyIcon fontSize="small" color="action" />
          </IconButton>
        </Tooltip>
      </Stack>
    </Box>
  );
};
