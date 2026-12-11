import { useState } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";

export default function Layout({ children, sidebar, topContent }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />

      {/* Main content pushed right on lg+ */}
      <div className="flex-1 flex flex-col min-h-screen lg:ml-56 print:ml-0">
        <Header onMenuClick={() => setIsSidebarOpen(true)} />

        <div className="flex-1 flex flex-col gap-6 px-4 md:px-8 pt-6 pb-10 print:p-0 w-full max-w-full">

          {/* Left / main column */}
          <div className="flex-1 min-w-0 flex flex-col gap-6">
            {topContent && <div className="min-w-0">{topContent}</div>}
            <main className="flex flex-col gap-6 min-w-0">
              {children}
            </main>
          </div>

          {/* Right sidebar column - only renders if sidebar prop passed */}
          {sidebar && (
            <aside className="w-full xl:w-80 shrink-0 flex flex-col gap-6">
              {sidebar}
            </aside>
          )}
        </div>

        <Footer />
      </div>
    </div>
  );
}