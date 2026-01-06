import { Chip, Tooltip, tooltipClasses } from "@mui/material";

interface IntegrationStatusConfig {
  label: string;
  tooltip: string;
  sx: {
    backgroundColor: string;
    color: string;
  };
}

const integrationStatusConfig: Record<boolean, IntegrationStatusConfig> = {
  true: {
    label: "Integrated",
    tooltip: "OEM brand is integrated and can sync data",
    sx: {
      backgroundColor: "#E8F5E9",
      color: "#2E7D32",
    },
  },
  false: {
    label: "Not Integrated",
    tooltip: "OEM brand is not integrated and cannot sync data",
    sx: {
      backgroundColor: "#F5F5F5",
      color: "#616161",
    },
  },
};

export interface OEMBrandIntegrationStatusChipProps {
  value: boolean;
}

export const OEMBrandIntegrationStatusChip = ({
  value,
}: OEMBrandIntegrationStatusChipProps): JSX.Element => {
  const config = integrationStatusConfig[value];

  return (
    <Tooltip
      title={config.tooltip}
      arrow
      sx={{
        [`& .${tooltipClasses.arrow}`]: {
          color: "rgba(97, 97, 97, 0.9)",
        },
        [`& .${tooltipClasses.tooltip}`]: {
          textAlign: "center",
        },
      }}
    >
      <Chip
        label={config.label}
        size="small"
        sx={{
          fontWeight: 500,
          ...config.sx,
        }}
      />
    </Tooltip>
  );
};
