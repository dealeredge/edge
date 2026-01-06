import { Box, Grid, Typography } from "@mui/material";

interface RepairOrderInfoProps {
  claim: {
    r0Number?: string;
    status?: string;
    submittedAt?: string;
    rejectionRiskMotive?: string;
    auditFlag?: boolean;
    repairOrder?: {
      repairOrderNumber?: string;
      repairOrderOpenedDateTime?: string;
      repairOrderCompletedDateTime?: string;
      repairOrderStatus?: string;
      departmentType?: string;
      promisedRepairCompletionDateTime?: string;
      repairOrderInvoiceDateTime?: string;
      laborActualHoursNumeric?: number;
      totalCustomerPayBillingHours?: number;
      totalWarrantyPayBillingHours?: number;
      orderNotes?: string[];
    };
  };
}

export const RepairOrderInfo = ({ claim }: RepairOrderInfoProps) => {
  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "2-digit",
      day: "2-digit",
      year: "numeric",
    });
  };

  const repairOrder = claim.repairOrder;

  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            RO Number
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {claim.r0Number || repairOrder?.repairOrderNumber || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Department Type
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {repairOrder?.departmentType || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            RO Open Date
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {formatDate(repairOrder?.repairOrderOpenedDateTime)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            RO Close Date
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {formatDate(repairOrder?.repairOrderCompletedDateTime)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Repair Order Status
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {repairOrder?.repairOrderStatus || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Promise Date
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {formatDate(repairOrder?.promisedRepairCompletionDateTime)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Invoice Date
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {formatDate(repairOrder?.repairOrderInvoiceDateTime)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Actual Labor Hours
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {repairOrder?.laborActualHoursNumeric || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Customer Pay Hours
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {repairOrder?.totalCustomerPayBillingHours || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Warranty Pay Hours
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {repairOrder?.totalWarrantyPayBillingHours || "-"}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Claim Submission Date
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {formatDate(claim.submittedAt)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Rejection Risk Reason
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {claim.rejectionRiskMotive || "-"}
          </Typography>
        </Grid>

        {claim.auditFlag && (
          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Flagged for Audit
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 500 }}>
              {claim.auditFlag ? "Yes" : "No"}
            </Typography>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};
