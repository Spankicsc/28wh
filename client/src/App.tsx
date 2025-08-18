import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { LanguageProvider } from "@/contexts/LanguageContext";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Article from "@/pages/article";
import CategoryPage from "@/pages/category";
import Admin from "@/pages/admin";
import AnalyticsDashboard from "@/pages/AnalyticsDashboard";
import TagsManagement from "@/pages/TagsManagement";
import SystemMonitoring from "@/pages/SystemMonitoring";

function Router() {
  // Temporarily show landing page while fixing authentication
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/article/:id" component={Article} />
      <Route path="/categoria/:category" component={CategoryPage} />
      <Route path="/admin" component={Admin} />
      <Route path="/analytics" component={AnalyticsDashboard} />
      <Route path="/tags" component={TagsManagement} />
      <Route path="/monitoring" component={SystemMonitoring} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
