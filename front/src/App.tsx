import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SidebarProvider } from "@/components/ui/sidebar";
import { WalletProvider } from "@/contexts/WalletContext";
import AppLayout from "./components/layout/AppLayout";
import Index from "./pages/Index";
import CirclesExplorer from "./pages/CirclesExplorer";
import CircleDetail from "./pages/CircleDetail";
import CreateCircle from "./pages/CreateCircle";
import MyCircles from "./pages/MyCircles";
import Automation from "./pages/Automation";
import Settings from "./pages/Settings";
import Learn from "./pages/Learn";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <WalletProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <SidebarProvider defaultOpen={true}>
            <AppLayout>
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/circles" element={<CirclesExplorer />} />
                <Route path="/circles/:id" element={<CircleDetail />} />
                <Route path="/create" element={<CreateCircle />} />
                <Route path="/my-circles" element={<MyCircles />} />
                <Route path="/automation" element={<Automation />} />
                <Route path="/settings" element={<Settings />} />
                <Route path="/learn" element={<Learn />} />
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppLayout>
          </SidebarProvider>
        </BrowserRouter>
      </WalletProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
