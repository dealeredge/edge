import { Box, Grid, Typography } from "@mui/material";

interface VehicleInformationProps {
  claim: {
    vin?: string;
    model?: string;
    year?: string;
    repairOrder?: {
      repairOrderVehicleLineItem?: {
        vehicle?: {
          vehicleId?: string;
          make?: string;
          model?: string;
          modelYear?: number;
          modelDescription?: string;
          actualOdometer?: number;
          engineGeneralDescription?: string;
          engineDetailedDescription?: string;
          transmissionTypeName?: string;
          bodyStyle?: string;
          trimCode?: string;
          inServiceDate?: string;
          fuelTypeCode?: string;
          driveTypeCode?: string;
          colorGroup?: Array<{
            colorItemCode?: string;
            colorDescription?: string;
            colorName?: string;
          }>;
        };
      };
    };
  };
}

export const VehicleInformation = ({ claim }: VehicleInformationProps) => {
  const vehicle = claim.repairOrder?.repairOrderVehicleLineItem?.vehicle;

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            VIN
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {claim.vin || vehicle?.vehicleId || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Vehicle Year
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {claim.year || vehicle?.modelYear?.toString() || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Vehicle Make
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {vehicle?.make || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Vehicle Model
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {claim.model || vehicle?.model || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Model Description
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {vehicle?.modelDescription || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Odometer Reading
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {vehicle?.actualOdometer || "-"}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
};
