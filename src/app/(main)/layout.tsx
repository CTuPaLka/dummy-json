import React from "react";

import { Header } from "@/widgets/header/ui/Header";

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateRows: "auto 1fr",
        minHeight: "100svh",
      }}>
      <Header />
      <div style={{ padding: 20 }}>{children}</div>
    </div>
  );
}
