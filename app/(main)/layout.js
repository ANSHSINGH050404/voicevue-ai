import React from "react";
import DashboardProvider from "./provider";
import ProtectedRoute from "@/components/ProtectedRoute";
import Header from "@/components/Header";

const DashboardLayout = ({ children }) => {
  return (
    <ProtectedRoute>
      <DashboardProvider>
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black">
          <Header />
          <div className="px-5 md:px-8 lg:px-10 py-8">{children}</div>
        </div>
      </DashboardProvider>
    </ProtectedRoute>
  );
};

export default DashboardLayout;
