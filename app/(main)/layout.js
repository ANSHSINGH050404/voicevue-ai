import React from "react";
import DashboardProvider from "./provider";
import ProtectedRoute from "@/components/ProtectedRoute";
import Header from "@/components/Header";

const DashboardLayout = ({ children }) => {
  return (
    <ProtectedRoute>
      <DashboardProvider>
        <div className="flex min-h-svh min-w-0 flex-1 flex-col bg-gradient-to-br from-gray-900 via-gray-800 to-black">
          <Header />
          <div className="min-w-0 flex-1 px-5 py-8 md:px-8 lg:px-10">{children}</div>
        </div>
      </DashboardProvider>
    </ProtectedRoute>
  );
};

export default DashboardLayout;
