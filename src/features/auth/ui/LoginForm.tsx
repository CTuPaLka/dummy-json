"use client";

import React, { useState } from "react";

import { Button } from "@/shared/ui/Button";

export function LoginForm() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      // Here we would call auth API
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <label style={{ display: "grid", gap: 6 }}>
        <span>Email</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={{
            padding: 10,
            borderRadius: 8,
            border: "1px solid rgba(0,0,0,0.15)",
          }}
        />
      </label>
      <label style={{ display: "grid", gap: 6 }}>
        <span>Пароль</span>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={{
            padding: 10,
            borderRadius: 8,
            border: "1px solid rgba(0,0,0,0.15)",
          }}
        />
      </label>
      <Button
        type="submit"
        disabled={loading}>
        {loading ? "Входим..." : "Войти"}
      </Button>
    </form>
  );
}
