"use client";

import Link from "next/link";

import { useGetUser } from "@/entities/user/hooks/use-get-user";

export function Header() {
  const { user } = useGetUser();
  return (
    <header
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 16,
        padding: "12px 20px",
        borderBottom: "1px solid rgba(0,0,0,0.1)",
        position: "sticky",
        top: 0,
        background: "var(--background)",
        zIndex: 10,
      }}>
      <nav style={{ display: "flex", gap: 12 }}>
        <Link href="/">Главная</Link>
        <Link href="/login">Логин</Link>
      </nav>
    </header>
  );
}
