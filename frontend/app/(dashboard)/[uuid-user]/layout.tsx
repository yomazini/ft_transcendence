import { DashboardNavbar } from "@/components/dashboard/layout/navbar";
import { AppSidebar } from "@/components/dashboard/layout/sidebar";
import FloatingChatWidget from "@/components/message/FloatingChatWidget";
import { AuthGuard } from "@/components/auth/auth-guard";
import {
  SidebarProvider,
  SidebarTrigger,
  SidebarInset,
} from "@/components/ui/sidebar";
import { ThemedToaster } from "@/components/dashboard/layout/themed-toaster";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <SidebarProvider className="w-full min-w-0 bg-sidebar">
        <AppSidebar />
        <SidebarInset className="min-w-0 flex-1 bg-background">
          <DashboardNavbar />

          <ThemedToaster />

          <main className="w-full min-w-0 max-w-full flex-1 p-3 sm:p-5">
            {children}
          </main>
        </SidebarInset>

        <FloatingChatWidget />
      </SidebarProvider>
    </AuthGuard>
  );
}
