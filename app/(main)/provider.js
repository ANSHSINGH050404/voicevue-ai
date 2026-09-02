import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import React from "react";
import { AppSidebar } from "./_components/Sidebar";

const DashboardProvider = ({ children }) => {
  return (
    <SidebarProvider className="min-h-svh w-full bg-gradient-to-br from-gray-900 via-gray-800 to-black">
      <AppSidebar />
      <SidebarInset>{children}</SidebarInset>
    </SidebarProvider>
  );
};

export default DashboardProvider;
