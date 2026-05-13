import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { useIsMobile } from "@/hooks/use-mobile";
import { ThemeToggle } from "@/components/ThemeToggle";
import BackToTop from "@/components/BackToTop";
import { GlobalSearch } from "@/components/GlobalSearch";
import { NotificationBell } from "@/components/NotificationBell";
import { useLocation } from "react-router-dom";

interface AppLayoutProps {
  children: React.ReactNode;
}

// Routes that render full-screen without layout chrome
const FULLSCREEN_ROUTES = ["/teleprompter", "/teleprompter/remote", "/prism-budget", "/admin/screendrop/popout"];
const FULLSCREEN_PREFIX = ["/rejection-advantage"];

const AppLayout = ({ children }: AppLayoutProps) => {
  const isMobile = useIsMobile();
  const location = useLocation();

  // Render without any layout chrome for fullscreen routes
  if (FULLSCREEN_ROUTES.includes(location.pathname) || FULLSCREEN_PREFIX.some(p => location.pathname.startsWith(p))) {
    return <>{children}</>;
  }

  if (isMobile) {
    return <><BackToTop />{children}</>;
  }

  return (
    <SidebarProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:z-[100] focus:top-2 focus:left-2 focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground focus:rounded-md focus:shadow-lg"
      >
        Skip to main content
      </a>
      <div className="min-h-screen flex w-full">
        <AppSidebar />
        <main id="main-content" className="flex-1 overflow-x-hidden" role="main">
          <div className="sticky top-0 z-40 flex items-center justify-between h-12 px-2 bg-dark-section text-dark-section-foreground backdrop-blur-md border-b border-dark-section/80">
            <SidebarTrigger />
            <div className="flex items-center gap-2">
              <GlobalSearch />
              <NotificationBell />
              <ThemeToggle />
            </div>
          </div>
          {children}
          <BackToTop />
        </main>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;
