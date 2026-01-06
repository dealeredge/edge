import React from "react";

import { Box, Button, Typography } from "@mui/material";

import { useTranslate } from "@refinedev/core";

import { useNavigate } from "react-router";

export const Unauthorized: React.FC = () => {
  const translate = useTranslate();
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        gap: 2,
      }}
    >
      <Typography variant="h4" component="h1">
        {translate("pages.unauthorized.title", "Unauthorized Access")}
      </Typography>
      <Typography variant="body1" color="text.secondary">
        {translate(
          "pages.unauthorized.message",
          "You don't have permission to access this page."
        )}
      </Typography>
      <Button variant="contained" onClick={() => navigate("/")} sx={{ mt: 2 }}>
        {translate("pages.unauthorized.back", "Back to Home")}
      </Button>
    </Box>
  );
};
