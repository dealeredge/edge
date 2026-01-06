import React, { useEffect, useState } from "react";

import AnalyticsIcon from "@mui/icons-material/Analytics";
import DescriptionIcon from "@mui/icons-material/Description";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import CardContent from "@mui/material/CardContent";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import Logo from "../../layout/logo";
import { styles } from "./styles";

export interface AuthLayoutProps {
  children: React.ReactNode;
  leftPanelContent?: React.ReactNode;
  pageTitle?: string;
  pageSubtitle?: string;
  mobileHeaderTitle?: string;
  mobileHeaderDescription?: string;
}

const carouselMessages = [
  {
    icon: DescriptionIcon,
    title: "Simplify Claim Processing",
    subtitle:
      "Automatically process and manage warranty claims, reducing manual tasks and errors. Streamline your workflow and focus on what matters most.",
  },
  {
    icon: RocketLaunchIcon,
    title: "Maximize ROI with Extra Cash",
    subtitle:
      "Unlock additional revenue opportunities with our Extra Cash module. Identify and capture unclaimed services, ensuring every opportunity is maximized.",
  },
  {
    icon: AnalyticsIcon,
    title: "Real-Time Insights & Control",
    subtitle:
      "Gain a clear view of your claims pipeline, performance, and profitability with real-time dashboards and analytics.",
  },
];

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  leftPanelContent,
  pageTitle,
  pageSubtitle,
  mobileHeaderTitle = "Welcome back",
  mobileHeaderDescription = "Get ready to speed up your claims.",
}) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % carouselMessages.length);
    }, 4000); // Change slide every 4 seconds

    return () => clearInterval(interval);
  }, []);

  const handleDotClick = (index: number) => {
    setCurrentSlide(index);
  };
  return (
    <Box sx={styles.container}>
      {/* Left Branding Panel */}
      <Stack
        sx={styles.leftPanel}
        justifyContent="center"
        alignItems="flex-start"
      >
        <Stack sx={styles.leftPanelContainer} spacing={0}>
          {leftPanelContent ?? (
            <>
              {/* Logo at the top */}
              <Box sx={styles.logoContainer}>
                <Logo />
              </Box>

              {/* Carousel content in the center */}
              <Stack
                sx={styles.carouselContainer}
                spacing={0}
                alignItems="flex-start"
              >
                <Box sx={styles.carouselIcon}>
                  {React.createElement(carouselMessages[currentSlide].icon, {
                    sx: styles.carouselIconSvg,
                  })}
                </Box>
                <Typography variant="h4" sx={styles.carouselTitle}>
                  {carouselMessages[currentSlide].title}
                </Typography>
                <Typography sx={styles.carouselSubtitle}>
                  {carouselMessages[currentSlide].subtitle}
                </Typography>
              </Stack>

              {/* Dots at the bottom */}
              <Stack direction="row" spacing={1} sx={styles.dotsContainer}>
                {carouselMessages.map((_, index) => (
                  <Box
                    key={index}
                    sx={index === currentSlide ? styles.dotActive : styles.dot}
                    onClick={() => handleDotClick(index)}
                  />
                ))}
              </Stack>
            </>
          )}
        </Stack>
      </Stack>
      {/* Right Content Panel */}
      <Box sx={styles.rightPanel}>
        <Stack spacing={2} sx={styles.contentWrapper}>
          {/* Mobile Branding Header */}
          <Stack sx={styles.mobileHeader} spacing={1}>
            <Typography variant="h4" sx={styles.mobileHeaderTitle}>
              {mobileHeaderTitle}
            </Typography>
            <Typography sx={styles.mobileHeaderDescription}>
              {mobileHeaderDescription}
            </Typography>
          </Stack>

          {/* Form Content */}
          <Card sx={styles.formCard}>
            <CardContent sx={styles.cardContent}>
              {/* Page Title & Subtitle */}
              <Stack spacing={1} sx={styles.pageHeader}>
                {pageTitle && (
                  <Typography component="h1" sx={styles.title}>
                    {pageTitle}
                  </Typography>
                )}
                {pageSubtitle && (
                  <Typography sx={styles.subtitle}>{pageSubtitle}</Typography>
                )}
              </Stack>

              {children}
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
};
