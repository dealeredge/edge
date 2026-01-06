import { ExpandMore } from "@mui/icons-material";
import {
  Box,
  Grid,
  Typography,
  Divider,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";

interface PartsPricingProps {
  claim: {
    partNumber?: string;
    partsTotal?: string | number;
    laborTotal?: string | number;
    subTotal?: string | number;
    total?: string | number;
    repairOrder?: {
      totalCustomerPayBillingHours?: number;
      totalWarrantyPayBillingHours?: number;
      laborRateAmount?: number;
      price?: Array<{
        priceCode?: string;
        chargeAmount?: number;
        priceDescription?: string;
        taxType?: string;
      }>;
      tax?: Array<{
        taxTypeCode?: string;
        taxAmount?: number;
        totalTaxableAmount?: number;
        nonTaxableAmount?: number;
      }>;
      job?: Array<{
        jobNumber?: number;
        operationName?: string;
        jobType?: string;
        pricing?: Array<{
          priceCode?: string;
          chargeAmount?: number;
          priceDescription?: string;
        }>;
        serviceParts?: Array<{
          partId?: string;
          itemId?: string;
          itemIdDescription?: string;
          itemQuantity?: number;
          pricing?: Array<{
            priceCode?: string;
            chargeAmount?: number;
            priceDescription?: string;
          }>;
        }>;
        serviceLabor?: Array<{
          laborOperationId?: string;
          laborOperationDescription?: string;
          laborAllowanceHoursNumeric?: number;
          laborActualHoursNumeric?: number;
          laborRateAmount?: number;
          pricing?: Array<{
            priceCode?: string;
            chargeAmount?: number;
            priceDescription?: string;
          }>;
        }>;
      }>;
    };
  };
}

export const PartsPricing = ({ claim }: PartsPricingProps) => {
  const formatCurrency = (amount?: number) => {
    if (!amount) return "-";
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatHours = (hours?: number) => {
    if (!hours) return "-";
    return `${hours.toFixed(1)} hrs`;
  };

  const getPriceByCode = (
    prices?: Array<{
      priceCode?: string;
      chargeAmount?: number;
      priceDescription?: string;
    }>,
    code: string
  ) => {
    const price = prices?.find((p) => p.priceCode === code);
    return price ? formatCurrency(price.chargeAmount) : "-";
  };

  const getTotalByType = (type: "parts" | "labor") => {
    const jobs = claim.repairOrder?.job || [];
    let total = 0;

    jobs.forEach((job) => {
      if (type === "parts" && job.serviceParts) {
        job.serviceParts.forEach((part) => {
          const totalPrice = part.pricing?.find(
            (p) => p.priceCode === "TotalPrice"
          );
          if (totalPrice?.chargeAmount) total += totalPrice.chargeAmount;
        });
      } else if (type === "labor" && job.serviceLabor) {
        job.serviceLabor.forEach((labor) => {
          const totalPrice = labor.pricing?.find(
            (p) => p.priceCode === "TotalPrice"
          );
          if (totalPrice?.chargeAmount) total += totalPrice.chargeAmount;
        });
      }
    });

    return total > 0 ? formatCurrency(total) : "-";
  };

  const getGrandTotal = () => {
    const totalPrice = claim.repairOrder?.price?.find(
      (p) => p.priceCode === "TotalPrice"
    );
    return totalPrice ? formatCurrency(totalPrice.chargeAmount) : "-";
  };

  const getTotalTax = () => {
    const totalTax = claim.repairOrder?.tax?.reduce(
      (sum, tax) => sum + (tax.taxAmount || 0),
      0
    );
    return totalTax ? formatCurrency(totalTax) : "-";
  };

  const repairOrder = claim.repairOrder;
  const jobs = repairOrder?.job || [];
  const allParts = jobs.flatMap((job) => job.serviceParts || []);
  const totalParts = allParts.length;

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        Pricing Summary
      </Typography>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Labor Hours (Customer Pay)
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {formatHours(repairOrder?.totalCustomerPayBillingHours)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Labor Hours (Warranty Pay)
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {formatHours(repairOrder?.totalWarrantyPayBillingHours)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Labor Rate
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {formatCurrency(repairOrder?.laborRateAmount)}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Total Parts ({totalParts})
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {getTotalByType("parts")}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Total Labor
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {getTotalByType("labor")}
          </Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            Total Tax
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {getTotalTax()}
          </Typography>
        </Grid>
      </Grid>

      <Divider sx={{ my: 3 }} />

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <Typography
            variant="h6"
            sx={{ fontWeight: 600, color: "primary.main" }}
          >
            Grand Total
          </Typography>
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, color: "primary.main" }}
          >
            {getGrandTotal()}
          </Typography>
        </Grid>
      </Grid>

      {/* Detailed Breakdown */}
      {repairOrder?.price && repairOrder.price.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Price Breakdown ({repairOrder.price.length} items)
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                {repairOrder.price.map((price, index) => (
                  <Grid item xs={12} md={6} key={index}>
                    <Box
                      sx={{
                        p: 1.5,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        bgcolor: "background.paper",
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {price.priceDescription || price.priceCode}
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {formatCurrency(price.chargeAmount)}
                      </Typography>
                      {price.taxType && (
                        <Typography variant="caption" color="text.secondary">
                          Tax Type: {price.taxType}
                        </Typography>
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Box>
      )}

      {/* Tax Breakdown */}
      {repairOrder?.tax && repairOrder.tax.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Accordion>
            <AccordionSummary expandIcon={<ExpandMore />}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                Tax Breakdown ({repairOrder.tax.length} items)
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Grid container spacing={2}>
                {repairOrder.tax.map((tax, index) => (
                  <Grid item xs={12} md={4} key={index}>
                    <Box
                      sx={{
                        p: 1.5,
                        border: "1px solid",
                        borderColor: "divider",
                        borderRadius: 1,
                        bgcolor: "grey.50",
                      }}
                    >
                      <Typography variant="body2" color="text.secondary">
                        {tax.taxTypeCode}
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 600 }}>
                        {formatCurrency(tax.taxAmount)}
                      </Typography>
                      {tax.totalTaxableAmount && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block" }}
                        >
                          Taxable: {formatCurrency(tax.totalTaxableAmount)}
                        </Typography>
                      )}
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </AccordionDetails>
          </Accordion>
        </Box>
      )}
    </Box>
  );
};
