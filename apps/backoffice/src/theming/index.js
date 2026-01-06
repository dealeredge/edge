import { createTheme, responsiveFontSizes } from "@mui/material";
import { components } from "./components";
import { darkPalette, lightPalette } from "./palette";
import { typography } from "./typography";
export let lightTheme = createTheme({
    palette: lightPalette,
    typography,
    components,
});
lightTheme = responsiveFontSizes(lightTheme);
export let darkTheme = createTheme({
    palette: darkPalette,
    typography,
    components,
});
darkTheme = responsiveFontSizes(darkTheme);
