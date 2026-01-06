import { ExpandMore } from "@mui/icons-material";
import {
  Box,
  Grid,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";

interface ServiceDetailsProps {
  claim: {
    repairOrder?: {
      job?: Array<{
        jobNumber?: number;
        operationName?: string;
        operationDescription?: string;
        jobType?: string;
        laborAllowanceHoursNumeric?: number;
        laborActualHoursNumeric?: number;
      }>;
    };
  };
}

export const ServiceDetails = ({ claim }: ServiceDetailsProps) => {
  const jobs = claim.repairOrder?.job || [];
  const totalJobs = jobs.length;
  const warrantyJobs = jobs.filter((job) => job.jobType === "Warranty").length;

  if (jobs.length === 0) {
    return (
      <Box>
        <Typography variant="body2" color="text.secondary">
          No service details available for this repair order.
        </Typography>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, fontWeight: 600 }}>
        Jobs ({jobs.length} total, {warrantyJobs.length} warranty)
      </Typography>

      {jobs.map((job, index) => (
        <Accordion
          key={index}
          sx={{ mb: 1, border: "1px solid", borderColor: "divider" }}
        >
          <AccordionSummary expandIcon={<ExpandMore />}>
            <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, mr: 2 }}>
                Job #{job.jobNumber} -{" "}
                {job.operationName || job.operationId || "Unknown Operation"}
              </Typography>
              <Box
                sx={{
                  px: 1.5,
                  py: 0.5,
                  borderRadius: 1,
                  bgcolor:
                    job.jobType === "Warranty" ? "success.light" : "info.light",
                  color:
                    job.jobType === "Warranty" ? "success.dark" : "info.dark",
                  fontSize: "0.75rem",
                  fontWeight: 600,
                }}
              >
                {job.jobType || "Unknown Type"}
              </Box>
            </Box>
          </AccordionSummary>
          <AccordionDetails>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Operation ID
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {job.operationId || "-"}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Job Status
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {job.jobStatusCode || "-"}
                </Typography>
              </Grid>

              {job.operationDescription && (
                <Grid item xs={12}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Operation Description
                  </Typography>
                  <Typography variant="body1" sx={{ fontWeight: 500 }}>
                    {job.operationDescription}
                  </Typography>
                </Grid>
              )}

              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Allowance Hours
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {job.laborAllowanceHoursNumeric}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Actual Hours
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {job.laborActualHoursNumeric}
                </Typography>
              </Grid>

              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Completion Date
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 500 }}>
                  {job.jobCompletionDate}
                </Typography>
              </Grid>

              {/* Codes and Comments */}
              {job.codesAndCommentsExpanded && (
                <>
                  {job.codesAndCommentsExpanded.complaintCode && (
                    <Grid item xs={12} md={6}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Complaint Code
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {job.codesAndCommentsExpanded.complaintCode}
                      </Typography>
                    </Grid>
                  )}

                  {job.codesAndCommentsExpanded.complaintDescription && (
                    <Grid item xs={12}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Complaint Description
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {job.codesAndCommentsExpanded.complaintDescription}
                      </Typography>
                    </Grid>
                  )}

                  {job.codesAndCommentsExpanded.causeDescription && (
                    <Grid item xs={12}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Cause Description
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {job.codesAndCommentsExpanded.causeDescription}
                      </Typography>
                    </Grid>
                  )}

                  {job.codesAndCommentsExpanded.correctionDescription && (
                    <Grid item xs={12}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Correction Description
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {job.codesAndCommentsExpanded.correctionDescription}
                      </Typography>
                    </Grid>
                  )}

                  {job.codesAndCommentsExpanded.defectCode && (
                    <Grid item xs={12} md={6}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        gutterBottom
                      >
                        Defect Code
                      </Typography>
                      <Typography variant="body1" sx={{ fontWeight: 500 }}>
                        {job.codesAndCommentsExpanded.defectCode}
                        {job.codesAndCommentsExpanded.defectCodeDescription &&
                          ` - ${job.codesAndCommentsExpanded.defectCodeDescription}`}
                      </Typography>
                    </Grid>
                  )}

                  {job.codesAndCommentsExpanded.technicianNotes &&
                    job.codesAndCommentsExpanded.technicianNotes.length > 0 && (
                      <Grid item xs={12}>
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          gutterBottom
                        >
                          Technician Notes
                        </Typography>
                        <Box sx={{ mt: 1 }}>
                          {job.codesAndCommentsExpanded.technicianNotes.map(
                            (note, noteIndex) => (
                              <Typography
                                key={noteIndex}
                                variant="body2"
                                sx={{
                                  mb: 1,
                                  p: 1,
                                  bgcolor: "grey.50",
                                  borderRadius: 1,
                                  border: "1px solid",
                                  borderColor: "grey.200",
                                }}
                              >
                                {note}
                              </Typography>
                            )
                          )}
                        </Box>
                      </Grid>
                    )}
                </>
              )}

              {/* Diagnostics */}
              {job.diagnostics && job.diagnostics.length > 0 && (
                <Grid item xs={12}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Diagnostic Information
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    {job.diagnostics.map((diagnostic, diagIndex) => (
                      <Box key={diagIndex} sx={{ mb: 1 }}>
                        {diagnostic.diagnosticCodes &&
                          diagnostic.diagnosticCodes.length > 0 && (
                            <Typography
                              variant="body2"
                              sx={{ fontWeight: 500 }}
                            >
                              Codes: {diagnostic.diagnosticCodes.join(", ")}
                            </Typography>
                          )}
                        {diagnostic.symptomCode && (
                          <Typography variant="body2">
                            Symptom: {diagnostic.symptomCode}
                          </Typography>
                        )}
                        {diagnostic.failureCode && (
                          <Typography variant="body2">
                            Failure: {diagnostic.failureCode}
                          </Typography>
                        )}
                      </Box>
                    ))}
                  </Box>
                </Grid>
              )}

              {/* Service Parts */}
              {job.serviceParts && job.serviceParts.length > 0 && (
                <Grid item xs={12}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Service Parts ({job.serviceParts.length})
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    {job.serviceParts.map((part, partIndex) => (
                      <Typography
                        key={partIndex}
                        variant="body2"
                        sx={{
                          mb: 0.5,
                          p: 1,
                          bgcolor: "grey.50",
                          borderRadius: 1,
                          border: "1px solid",
                          borderColor: "grey.200",
                        }}
                      >
                        <strong>{part.itemId || part.partId}:</strong>{" "}
                        {part.itemIdDescription || "No description"}
                        (Qty: {part.itemQuantity || "N/A"})
                      </Typography>
                    ))}
                  </Box>
                </Grid>
              )}

              {/* Warranty Claims */}
              {job.warrantyClaim && job.warrantyClaim.length > 0 && (
                <Grid item xs={12}>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    gutterBottom
                  >
                    Warranty Claims
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    {job.warrantyClaim.map((warranty, warrantyIndex) => (
                      <Box
                        key={warrantyIndex}
                        sx={{
                          mb: 1,
                          p: 1,
                          bgcolor: "success.light",
                          borderRadius: 1,
                          border: "1px solid",
                          borderColor: "success.dark",
                          color: "success.dark",
                        }}
                      >
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          Claim: {warranty.claimNumber}
                        </Typography>
                        {warranty.claimTypeString && (
                          <Typography variant="caption">
                            Type: {warranty.claimTypeString}
                          </Typography>
                        )}
                        {warranty.authorizationCode &&
                          warranty.authorizationCode.length > 0 && (
                            <Typography
                              variant="caption"
                              sx={{ display: "block" }}
                            >
                              Auth Codes:{" "}
                              {warranty.authorizationCode.join(", ")}
                            </Typography>
                          )}
                      </Box>
                    ))}
                  </Box>
                </Grid>
              )}
            </Grid>
          </AccordionDetails>
        </Accordion>
      ))}
    </Box>
  );
};
