"use client";

import React, { useState } from "react";

import { useRouter } from "next/navigation";

import AuthorizationApi from "@/shared/api/Authorization";
import { Button } from "@/shared/ui/Button";

export function LoginForm() {
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const { push } = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await AuthorizationApi.login({ password, username: login });
      if (data) {
        void push("/");
      }
      throw new TypeError("Ошибка авторизации");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: "grid", gap: 12, maxWidth: 360 }}>
      <label style={{ display: "grid", gap: 6 }}>
        <span>Login</span>
        <input
          // type="email"
          value={login}
          onChange={(e) => setLogin(e.target.value)}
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
