import {
  Link as ConnectionIcon,
  Assignment as ClaimsIcon,
  People as UsersIcon,
  Dashboard as DashboardIcon,
  DirectionsCar as CarIcon,
  Storefront as StorefrontIcon,
  BarChart as AnalyticsIcon,
  Person as PersonIcon,
} from "@mui/icons-material";
import { CssBaseline, GlobalStyles } from "@mui/material";

import { Authenticated, CanAccess, Refine } from "@refinedev/core";
import { DevtoolsPanel, DevtoolsProvider } from "@refinedev/devtools";
import { RefineKbar, RefineKbarProvider } from "@refinedev/kbar";
import { ErrorComponent } from "@refinedev/mui";
import routerBindings, {
  CatchAllNavigate,
  DocumentTitleHandler,
  NavigateToResource,
  UnsavedChangesNotifier,
} from "@refinedev/react-router";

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
  return (
    <ColorModeContextProvider>
      <CssBaseline />
      <GlobalStyles styles={{ html: { WebkitFontSmoothing: "auto" } }} />
      <RefineKbarProvider>
        <BrowserRouter>
          <DevtoolsProvider>
            <Refine
              authProvider={authProvider}
              dataProvider={dataProvider}
              notificationProvider={notificationProvider}
              routerProvider={routerBindings}
              accessControlProvider={accessControlProvider}
              resources={[
                {
                  name: "claims",
                  list: "/claims",
                  show: "/claims/:id/show",
                  meta: {
                    canDelete: true,
                    icon: <ClaimsIcon />,
                  },
                },
                {
                  name: "analytics",
                  list: "/analytics",
                  meta: {
                    canDelete: false,
                    icon: <AnalyticsIcon />,
                  },
                },
                {
                  name: "oem-connections",
                  list: "/oem-connections",
                  meta: {
                    canDelete: true,
                    icon: <ConnectionIcon />,
                  },
                },
                {
                  name: "dealerships",
                  list: "/dealerships",
                  meta: {
                    canDelete: true,
                    icon: <StorefrontIcon />,
                  },
                },
                {
                  name: "oems",
                  list: "/oems",
                  meta: {
                    canDelete: true,
                    icon: <CarIcon />,
                  },
                },
                {
                  name: "dms",
                  list: "/dms",
                  meta: {
                    canDelete: true,
                    icon: <DashboardIcon />,
                  },
                },
                {
                  name: "users",
                  list: "/users",
                  meta: {
                    canDelete: true,
                    icon: <UsersIcon />,
                  },
                },
                {
                  name: "My Profile",
                  list: "/profile",
                  meta: {
                    canDelete: false,
                    icon: <PersonIcon />,
                    hide: true, // Hide from sidebar menu since it's accessed via user menu
                  },
                },
              ]}
              options={{
                syncWithLocation: true,
                warnWhenUnsavedChanges: true,
                useNewQueryKeys: true,
                projectId: "n9r41n-ltJcbd-fLAH5G",
              }}
            >
              <Routes>
                <Route
                  element={
                    <Authenticated
                      key="authenticated-layout"
                      fallback={<CatchAllNavigate to="/login" />}
                    >
                      <ThemedLayoutV2>
                        <Outlet />
                      </ThemedLayoutV2>
                    </Authenticated>
                  }
                >
                  <Route
                    index
                    element={<NavigateToResource resource="dealerships" />}
                  />
                  <Route path="/analytics">
                    <Route
                      index
                      element={
                        <CanAccess
                          resource="analytics"
                          action="list"
                          fallback={<Unauthorized />}
                        >
                          <AnalyticsDashboard />
                        </CanAccess>
                      }
                    />
                  </Route>
                  <Route path="/dealerships">
                    <Route
                      index
                      element={
                        <CanAccess
                          resource="dealerships"
                          action="list"
                          fallback={<Unauthorized />}
                        >
                          <DealershipList />
                        </CanAccess>
                      }
                    />
                  </Route>
                  <Route path="/claims">
                    <Route
                      index
                      element={
                        <CanAccess
                          resource="claims"
                          action="list"
                          fallback={<Unauthorized />}
                        >
                          <ClaimsList />
                        </CanAccess>
                      }
                    />
                    <Route
                      path=":id/show"
                      element={
                        <CanAccess
                          resource="claims"
                          action="show"
                          fallback={<Unauthorized />}
                        >
                          <ClaimsShow />
                        </CanAccess>
                      }
                    />
                  </Route>
                  <Route path="/oem-connections">
                    <Route
                      index
                      element={
                        <CanAccess
                          resource="oem-connections"
                          action="list"
                          fallback={<Unauthorized />}
                        >
                          <OemConnectionsList />
                        </CanAccess>
                      }
                    />
                  </Route>
                  <Route path="/oems">
                    <Route
                      index
                      element={
                        <CanAccess
                          resource="oems"
                          action="list"
                          fallback={<Unauthorized />}
                        >
                          <OEMBrandList />
                        </CanAccess>
                      }
                    />
                  </Route>
                  <Route path="/dms">
                    <Route
                      index
                      element={
                        <CanAccess
                          resource="dms"
                          action="list"
                          fallback={<Unauthorized />}
                        >
                          <DMSList />
                        </CanAccess>
                      }
                    />
                  </Route>
                  <Route path="/users">
                    <Route
                      index
                      element={
                        <CanAccess
                          resource="users"
                          action="list"
                          fallback={<Unauthorized />}
                        >
                          <UsersList />
                        </CanAccess>
                      }
                    />
                  </Route>
                  <Route path="/profile">
                    <Route index element={<ProfileScreen />} />
                  </Route>
                  <Route path="*" element={<ErrorComponent />} />
                </Route>
                <Route
                  element={
                    <Authenticated
                      key="authenticated-auth"
                      fallback={<Outlet />}
                    >
                      <NavigateToResource />
                    </Authenticated>
                  }
                >
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/update-password" element={<UpdatePassword />} />
                </Route>
              </Routes>
              <RefineKbar />
              <UnsavedChangesNotifier />
              <DocumentTitleHandler
                handler={({ action, resource }) => {
                  let title = "DealerEdge"; // Default title

                  if (resource && action) {
                    title = `${
                      resource.name.charAt(0).toUpperCase() +
                      resource.name.slice(1)
                    } | DealerEdge`;
                  }

                  return title;
                }}
              />
            </Refine>
            <DevtoolsPanel />
            <ToastContainer
              position="bottom-right"
              autoClose={3000}
              hideProgressBar
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              closeButton={false}
            />
          </DevtoolsProvider>
        </BrowserRouter>
      </RefineKbarProvider>
    </ColorModeContextProvider>
  );
}

export default App;
