import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ExpandMore } from "@mui/icons-material";
import { Box, Grid, Typography, Divider, Accordion, AccordionSummary, AccordionDetails, } from "@mui/material";
export const PartsPricing = ({ claim }) => {
    const formatCurrency = (amount) => {
        if (!amount)
            return "-";
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: "USD",
        }).format(amount);
    };
    const formatHours = (hours) => {
        if (!hours)
            return "-";
        return `${hours.toFixed(1)} hrs`;
    };
    const getPriceByCode = (prices, code) => {
        const price = prices?.find((p) => p.priceCode === code);
        return price ? formatCurrency(price.chargeAmount) : "-";
    };
    const getTotalByType = (type) => {
        const jobs = claim.repairOrder?.job || [];
        let total = 0;
        jobs.forEach((job) => {
            if (type === "parts" && job.serviceParts) {
                job.serviceParts.forEach((part) => {
                    const totalPrice = part.pricing?.find((p) => p.priceCode === "TotalPrice");
                    if (totalPrice?.chargeAmount)
                        total += totalPrice.chargeAmount;
                });
            }
            else if (type === "labor" && job.serviceLabor) {
                job.serviceLabor.forEach((labor) => {
                    const totalPrice = labor.pricing?.find((p) => p.priceCode === "TotalPrice");
                    if (totalPrice?.chargeAmount)
                        total += totalPrice.chargeAmount;
                });
            }
        });
        return total > 0 ? formatCurrency(total) : "-";
    };
    const getGrandTotal = () => {
        const totalPrice = claim.repairOrder?.price?.find((p) => p.priceCode === "TotalPrice");
        return totalPrice ? formatCurrency(totalPrice.chargeAmount) : "-";
    };
    const getTotalTax = () => {
        const totalTax = claim.repairOrder?.tax?.reduce((sum, tax) => sum + (tax.taxAmount || 0), 0);
        return totalTax ? formatCurrency(totalTax) : "-";
    };
    const repairOrder = claim.repairOrder;
    const jobs = repairOrder?.job || [];
    const allParts = jobs.flatMap((job) => job.serviceParts || []);
    const totalParts = allParts.length;
    return (_jsxs(Box, { children: [_jsx(Typography, { variant: "h6", sx: { mb: 2, fontWeight: 600 }, children: "Pricing Summary" }), _jsxs(Grid, { container: true, spacing: 3, children: [_jsxs(Grid, { item: true, xs: 12, md: 6, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: "Labor Hours (Customer Pay)" }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: formatHours(repairOrder?.totalCustomerPayBillingHours) })] }), _jsxs(Grid, { item: true, xs: 12, md: 6, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: "Labor Hours (Warranty Pay)" }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: formatHours(repairOrder?.totalWarrantyPayBillingHours) })] }), _jsxs(Grid, { item: true, xs: 12, md: 6, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: "Labor Rate" }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: formatCurrency(repairOrder?.laborRateAmount) })] }), _jsxs(Grid, { item: true, xs: 12, md: 6, children: [_jsxs(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: ["Total Parts (", totalParts, ")"] }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: getTotalByType("parts") })] }), _jsxs(Grid, { item: true, xs: 12, md: 6, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: "Total Labor" }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: getTotalByType("labor") })] }), _jsxs(Grid, { item: true, xs: 12, md: 6, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", gutterBottom: true, children: "Total Tax" }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 500 }, children: getTotalTax() })] })] }), _jsx(Divider, { sx: { my: 3 } }), _jsx(Grid, { container: true, spacing: 2, children: _jsxs(Grid, { item: true, xs: 12, md: 6, children: [_jsx(Typography, { variant: "h6", sx: { fontWeight: 600, color: "primary.main" }, children: "Grand Total" }), _jsx(Typography, { variant: "h5", sx: { fontWeight: 700, color: "primary.main" }, children: getGrandTotal() })] }) }), repairOrder?.price && repairOrder.price.length > 0 && (_jsx(Box, { sx: { mt: 3 }, children: _jsxs(Accordion, { children: [_jsx(AccordionSummary, { expandIcon: _jsx(ExpandMore, {}), children: _jsxs(Typography, { variant: "subtitle1", sx: { fontWeight: 600 }, children: ["Price Breakdown (", repairOrder.price.length, " items)"] }) }), _jsx(AccordionDetails, { children: _jsx(Grid, { container: true, spacing: 2, children: repairOrder.price.map((price, index) => (_jsx(Grid, { item: true, xs: 12, md: 6, children: _jsxs(Box, { sx: {
                                            p: 1.5,
                                            border: "1px solid",
                                            borderColor: "divider",
                                            borderRadius: 1,
                                            bgcolor: "background.paper",
                                        }, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", children: price.priceDescription || price.priceCode }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 600 }, children: formatCurrency(price.chargeAmount) }), price.taxType && (_jsxs(Typography, { variant: "caption", color: "text.secondary", children: ["Tax Type: ", price.taxType] }))] }) }, index))) }) })] }) })), repairOrder?.tax && repairOrder.tax.length > 0 && (_jsx(Box, { sx: { mt: 2 }, children: _jsxs(Accordion, { children: [_jsx(AccordionSummary, { expandIcon: _jsx(ExpandMore, {}), children: _jsxs(Typography, { variant: "subtitle1", sx: { fontWeight: 600 }, children: ["Tax Breakdown (", repairOrder.tax.length, " items)"] }) }), _jsx(AccordionDetails, { children: _jsx(Grid, { container: true, spacing: 2, children: repairOrder.tax.map((tax, index) => (_jsx(Grid, { item: true, xs: 12, md: 4, children: _jsxs(Box, { sx: {
                                            p: 1.5,
                                            border: "1px solid",
                                            borderColor: "divider",
                                            borderRadius: 1,
                                            bgcolor: "grey.50",
                                        }, children: [_jsx(Typography, { variant: "body2", color: "text.secondary", children: tax.taxTypeCode }), _jsx(Typography, { variant: "body1", sx: { fontWeight: 600 }, children: formatCurrency(tax.taxAmount) }), tax.totalTaxableAmount && (_jsxs(Typography, { variant: "caption", color: "text.secondary", sx: { display: "block" }, children: ["Taxable: ", formatCurrency(tax.totalTaxableAmount)] }))] }) }, index))) }) })] }) }))] }));
};
