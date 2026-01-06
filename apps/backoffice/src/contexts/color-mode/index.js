import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useEffect, useState, } from "react";
import { ThemeProvider } from "@mui/material/styles";
import { darkTheme, lightTheme } from "../../theming";
export const ColorModeContext = createContext({});
export const ColorModeContextProvider = ({ children, }) => {
    const colorModeFromLocalStorage = localStorage.getItem("colorMode");
    const isSystemPreferenceDark = window?.matchMedia("(prefers-color-scheme: dark)").matches;
    const systemPreference = isSystemPreferenceDark ? "dark" : "light";
    const [mode, setMode] = useState(colorModeFromLocalStorage || systemPreference);
    useEffect(() => {
        window.localStorage.setItem("colorMode", mode);
    }, [mode]);
    const setColorMode = () => {
        if (mode === "light") {
            setMode("dark");
        }
        else {
            setMode("light");
        }
    };
    return (_jsx(ColorModeContext.Provider, { value: {
            setMode: setColorMode,
            mode,
        }, children: _jsx(ThemeProvider, { theme: mode === "light" ? lightTheme : darkTheme, children: children }) }));
};
