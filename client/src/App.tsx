import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { ThemeProvider } from "@/components/theme-provider";
import Layout from "@/components/Layout";
import Home from "@/pages/Home";
import Section from "@/pages/Section";
import MapPage from "@/pages/MapPage";
import WorkflowGuide from "@/pages/WorkflowGuide";
import DocumentVault from "@/pages/DocumentVault";
import VendorDirectory from "@/pages/VendorDirectory";
import WorkHistory from "@/pages/WorkHistory";
import PropertyTasks from "@/pages/PropertyTasks";
import EquipmentMaintenance from "@/pages/EquipmentMaintenance";
import NotFound from "@/pages/NotFound";
function Router() {
  // make sure to consider if you need authentication for certain routes
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/section/:id" component={Section} />
        <Route path="/map" component={MapPage} />
        <Route path="/workflow-guide" component={WorkflowGuide} />
        <Route path="/documents" component={DocumentVault} />
        <Route path="/vendors" component={VendorDirectory} />
        <Route path="/work-history" component={WorkHistory} />
        <Route path="/tasks" component={PropertyTasks} />
        <Route path="/equipment-maintenance" component={EquipmentMaintenance} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <Router />
        <Toaster />
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
