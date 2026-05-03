import { useEffect, useRef, useState } from "react";
import { useAuth } from "../store/auth";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api";

declare global {
  interface Window {
    google?: any;
  }
}

const SCRIPT_SRC = "https://accounts.google.com/gsi/client";

export default function GoogleButton() {
  const ref = useRef<HTMLDivElement>(null);
  const [clientId, setClientId] = useState<string>("");
  const [error, setError] = useState<string>("");
  const setUser = useAuth((s) => s.setSession);
  const nav = useNavigate();

  useEffect(() => {
    api
      .get("/auth/config")
      .then((r) => setClientId(r.data.googleClientId || ""))
      .catch(() => setClientId(""));
  }, []);

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;
    function init() {
      if (cancelled || !window.google || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (resp: { credential: string }) => {
          try {
            const r = await api.post("/auth/google", { credential: resp.credential });
            setUser(r.data.user, r.data.token);
            nav("/");
          } catch (e: any) {
            setError(e.response?.data?.error || "Falha no login com Google");
          }
        },
      });
      window.google.accounts.id.renderButton(ref.current, {
        theme: "outline",
        size: "large",
        width: 320,
        text: "continue_with",
        shape: "rectangular",
        locale: "pt-BR",
      });
    }

    if (window.google?.accounts?.id) {
      init();
    } else if (!document.querySelector(`script[src="${SCRIPT_SRC}"]`)) {
      const s = document.createElement("script");
      s.src = SCRIPT_SRC;
      s.async = true;
      s.defer = true;
      s.onload = init;
      document.head.appendChild(s);
    } else {
      const t = setInterval(() => {
        if (window.google?.accounts?.id) {
          clearInterval(t);
          init();
        }
      }, 200);
      return () => clearInterval(t);
    }
    return () => {
      cancelled = true;
    };
  }, [clientId, setUser, nav]);

  if (!clientId) return null;

  return (
    <div className="mt-4">
      <div className="my-3 flex items-center gap-3 text-xs text-slate-400">
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        ou
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
      </div>
      <div ref={ref} className="flex justify-center" />
      {error && <p className="mt-2 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
