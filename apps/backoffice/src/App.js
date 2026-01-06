import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Link as ConnectionIcon, Assignment as ClaimsIcon, People as UsersIcon, Dashboard as DashboardIcon, DirectionsCar as CarIcon, Storefront as StorefrontIcon, BarChart as AnalyticsIcon, Person as PersonIcon, } from "@mui/icons-material";
import { CssBaseline, GlobalStyles } from "@mui/material";
import { Authenticated, CanAccess, Refine } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import { ErrorComponent } from "@refinedev/mui";
import routerBindings, { CatchAllNavigate, DocumentTitleHandler, NavigateToResource, UnsavedChangesNotifier, } from "@refinedev/react-router";
import { ThemedLayoutV2 } from "./components/layout";
import { notificationProvider } from "./components/notification";
import { Unauthorized } from "./components/unauthorized";
import { ColorModeContextProvider } from "./contexts/color-mode";
import { AnalyticsDashboard } from "./modules/analytics";
import { ForgotPassword } from "./modules/auth/forgot-password";
import { Login } from "./modules/auth/login";
import { Register } from "./modules/auth/register";
import { UpdatePassword } from "./modules/auth/update-password";
import { ClaimsList, ClaimsShow } from "./modules/claims";
import { DealershipList } from "./modules/dealerships/screens";
import { DMSList } from "./modules/dms/screens";
import { OemConnectionsList } from "./modules/oem-connections";
import { OEMBrandList } from "./modules/oems/screens";
import { ProfileScreen } from "./modules/profile";
import { UsersList } from "./modules/users/screens/list";
import { accessControlProvider } from "./providers/access-control-provider";
import { authProvider } from "./providers/auth-provider";
import { dataProvider } from "./providers/data-provider";
import { BrowserRouter, Outlet, Route, Routes } from "react-router";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
function App() {
    return (_jsxs(ColorModeContextProvider, { children: [_jsx(CssBaseline, {}), _jsx(GlobalStyles, { styles: { html: { WebkitFontSmoothing: "auto" } } }), _jsx(RefineKbarProvider, { children: _jsx(BrowserRouter, { children: _jsxs(DevtoolsProvider, { children: [_jsxs(Refine, { authProvider: authProvider, dataProvider: dataProvider, notificationProvider: notificationProvider, routerProvider: routerBindings, accessControlProvider: accessControlProvider, resources: [
                                    {
                                        name: "claims",
                                        list: "/claims",
                                        show: "/claims/:id/show",
                                        meta: {
                                            canDelete: true,
                                            icon: _jsx(ClaimsIcon, {}),
                                        },
                                    },
                                    {
                                        name: "analytics",
                                        list: "/analytics",
                                        meta: {
                                            canDelete: false,
                                            icon: _jsx(AnalyticsIcon, {}),
                                        },
                                    },
                                    {
                                        name: "oem-connections",
                                        list: "/oem-connections",
                                        meta: {
                                            canDelete: true,
                                            icon: _jsx(ConnectionIcon, {}),
                                        },
                                    },
                                    {
                                        name: "dealerships",
                                        list: "/dealerships",
                                        meta: {
                                            canDelete: true,
                                            icon: _jsx(StorefrontIcon, {}),
                                        },
                                    },
                                    {
                                        name: "oems",
                                        list: "/oems",
                                        meta: {
                                            canDelete: true,
                                            icon: _jsx(CarIcon, {}),
                                        },
                                    },
                                    {
                                        name: "dms",
                                        list: "/dms",
                                        meta: {
                                            canDelete: true,
                                            icon: _jsx(DashboardIcon, {}),
                                        },
                                    },
                                    {
                                        name: "users",
                                        list: "/users",
                                        meta: {
                                            canDelete: true,
                                            icon: _jsx(UsersIcon, {}),
                                        },
                                    },
                                    {
                                        name: "My Profile",
                                        list: "/profile",
                                        meta: {
                                            canDelete: false,
                                            icon: _jsx(PersonIcon, {}),
                                            hide: true, // Hide from sidebar menu since it's accessed via user menu
                                        },
                                    },
                                ], options: {
                                    syncWithLocation: true,
                                    warnWhenUnsavedChanges: true,
                                    useNewQueryKeys: true,
                                    projectId: "n9r41n-ltJcbd-fLAH5G",
                                }, children: [_jsxs(Routes, { children: [_jsxs(Route, { element: _jsx(Authenticated, { fallback: _jsx(CatchAllNavigate, { to: "/login" }), children: _jsx(ThemedLayoutV2, { children: _jsx(Outlet, {}) }) }, "authenticated-layout"), children: [_jsx(Route, { index: true, element: _jsx(NavigateToResource, { resource: "dealerships" }) }), _jsx(Route, { path: "/analytics", children: _jsx(Route, { index: true, element: _jsx(CanAccess, { resource: "analytics", action: "list", fallback: _jsx(Unauthorized, {}), children: _jsx(AnalyticsDashboard, {}) }) }) }), _jsx(Route, { path: "/dealerships", children: _jsx(Route, { index: true, element: _jsx(CanAccess, { resource: "dealerships", action: "list", fallback: _jsx(Unauthorized, {}), children: _jsx(DealershipList, {}) }) }) }), _jsxs(Route, { path: "/claims", children: [_jsx(Route, { index: true, element: _jsx(CanAccess, { resource: "claims", action: "list", fallback: _jsx(Unauthorized, {}), children: _jsx(ClaimsList, {}) }) }), _jsx(Route, { path: ":id/show", element: _jsx(CanAccess, { resource: "claims", action: "show", fallback: _jsx(Unauthorized, {}), children: _jsx(ClaimsShow, {}) }) })] }), _jsx(Route, { path: "/oem-connections", children: _jsx(Route, { index: true, element: _jsx(CanAccess, { resource: "oem-connections", action: "list", fallback: _jsx(Unauthorized, {}), children: _jsx(OemConnectionsList, {}) }) }) }), _jsx(Route, { path: "/oems", children: _jsx(Route, { index: true, element: _jsx(CanAccess, { resource: "oems", action: "list", fallback: _jsx(Unauthorized, {}), children: _jsx(OEMBrandList, {}) }) }) }), _jsx(Route, { path: "/dms", children: _jsx(Route, { index: true, element: _jsx(CanAccess, { resource: "dms", action: "list", fallback: _jsx(Unauthorized, {}), children: _jsx(DMSList, {}) }) }) }), _jsx(Route, { path: "/users", children: _jsx(Route, { index: true, element: _jsx(CanAccess, { resource: "users", action: "list", fallback: _jsx(Unauthorized, {}), children: _jsx(UsersList, {}) }) }) }), _jsx(Route, { path: "/profile", children: _jsx(Route, { index: true, element: _jsx(ProfileScreen, {}) }) }), _jsx(Route, { path: "*", element: _jsx(ErrorComponent, {}) })] }), _jsxs(Route, { element: _jsx(Authenticated, { fallback: _jsx(Outlet, {}), children: _jsx(NavigateToResource, {}) }, "authenticated-auth"), children: [_jsx(Route, { path: "/login", element: _jsx(Login, {}) }), _jsx(Route, { path: "/register", element: _jsx(Register, {}) }), _jsx(Route, { path: "/forgot-password", element: _jsx(ForgotPassword, {}) }), _jsx(Route, { path: "/update-password", element: _jsx(UpdatePassword, {}) })] })] }), _jsx(RefineKbar, {}), _jsx(UnsavedChangesNotifier, {}), _jsx(DocumentTitleHandler, { handler: ({ action, resource }) => {
                                            let title = "DealerEdge"; // Default title
                                            if (resource && action) {
                                                title = `${resource.name.charAt(0).toUpperCase() +
                                                    resource.name.slice(1)} | DealerEdge`;
                                            }
                                            return title;
                                        } })] }), _jsx(DevtoolsPanel, {}), _jsx(ToastContainer, { position: "bottom-right", autoClose: 3000, hideProgressBar: true, newestOnTop: false, closeOnClick: true, rtl: false, pauseOnFocusLoss: true, draggable: true, pauseOnHover: true, closeButton: false })] }) }) })] }));
}
export default App;
