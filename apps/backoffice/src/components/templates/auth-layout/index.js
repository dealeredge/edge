import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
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
const carouselMessages = [
    {
        icon: DescriptionIcon,
        title: "Simplify Claim Processing",
        subtitle: "Automatically process and manage warranty claims, reducing manual tasks and errors. Streamline your workflow and focus on what matters most.",
    },
    {
        icon: RocketLaunchIcon,
        title: "Maximize ROI with Extra Cash",
        subtitle: "Unlock additional revenue opportunities with our Extra Cash module. Identify and capture unclaimed services, ensuring every opportunity is maximized.",
    },
    {
        icon: AnalyticsIcon,
        title: "Real-Time Insights & Control",
        subtitle: "Gain a clear view of your claims pipeline, performance, and profitability with real-time dashboards and analytics.",
    },
];
export const AuthLayout = ({ children, leftPanelContent, pageTitle, pageSubtitle, mobileHeaderTitle = "Welcome back", mobileHeaderDescription = "Get ready to speed up your claims.", }) => {
    const [currentSlide, setCurrentSlide] = useState(0);
    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % carouselMessages.length);
        }, 4000); // Change slide every 4 seconds
        return () => clearInterval(interval);
    }, []);
    const handleDotClick = (index) => {
        setCurrentSlide(index);
    };
    return (_jsxs(Box, { sx: styles.container, children: [_jsx(Stack, { sx: styles.leftPanel, justifyContent: "center", alignItems: "flex-start", children: _jsx(Stack, { sx: styles.leftPanelContainer, spacing: 0, children: leftPanelContent ?? (_jsxs(_Fragment, { children: [_jsx(Box, { sx: styles.logoContainer, children: _jsx(Logo, {}) }), _jsxs(Stack, { sx: styles.carouselContainer, spacing: 0, alignItems: "flex-start", children: [_jsx(Box, { sx: styles.carouselIcon, children: React.createElement(carouselMessages[currentSlide].icon, {
                                            sx: styles.carouselIconSvg,
                                        }) }), _jsx(Typography, { variant: "h4", sx: styles.carouselTitle, children: carouselMessages[currentSlide].title }), _jsx(Typography, { sx: styles.carouselSubtitle, children: carouselMessages[currentSlide].subtitle })] }), _jsx(Stack, { direction: "row", spacing: 1, sx: styles.dotsContainer, children: carouselMessages.map((_, index) => (_jsx(Box, { sx: index === currentSlide ? styles.dotActive : styles.dot, onClick: () => handleDotClick(index) }, index))) })] })) }) }), _jsx(Box, { sx: styles.rightPanel, children: _jsxs(Stack, { spacing: 2, sx: styles.contentWrapper, children: [_jsxs(Stack, { sx: styles.mobileHeader, spacing: 1, children: [_jsx(Typography, { variant: "h4", sx: styles.mobileHeaderTitle, children: mobileHeaderTitle }), _jsx(Typography, { sx: styles.mobileHeaderDescription, children: mobileHeaderDescription })] }), _jsx(Card, { sx: styles.formCard, children: _jsxs(CardContent, { sx: styles.cardContent, children: [_jsxs(Stack, { spacing: 1, sx: styles.pageHeader, children: [pageTitle && (_jsx(Typography, { component: "h1", sx: styles.title, children: pageTitle })), pageSubtitle && (_jsx(Typography, { sx: styles.subtitle, children: pageSubtitle }))] }), children] }) })] }) })] }));
};
