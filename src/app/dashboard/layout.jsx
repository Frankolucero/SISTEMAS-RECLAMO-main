// src/app/dashboard/layout.jsx

import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

export default function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      
      {/* HEADER: 100% de ancho */}
      <Header />

      {/* BODY: Sidebar + Contenido */}
      <div className="flex flex-1">
        <Sidebar />

        <main className="flex-1 p-6 bg-gray-50">
          {children}
        </main>
      </div>
    </div>
  );
}
