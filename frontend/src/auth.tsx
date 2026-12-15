import {
  createContext, useCallback, useContext, useEffect, useRef, useState,
  type ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { ArrowRight, CheckCircle2, Mail, ShieldCheck } from "lucide-react";
import type { Language } from "./seller-copy";
import { backendConfigured } from "./lib/backend-config";
import "./auth.css";
import { recoveryCopy } from "./recovery-copy";

type StaffRole = "owner" | "operator" | null;
type AuthState = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  staffRole: StaffRole;
  adminVerified: boolean;
  error: string | null;
  callbackPending: boolean;
  callbackError: string | null;
  recoverySession: boolean;
  invitationSession: boolean;
  signOut: () => Promise<void>;
  refreshAuth: () => Promise<void>;
  clearRecovery: () => void;
};
const AuthContext = createContext<AuthState | null>(null);

// The SDK is fetched after the first render so it does not delay the homepage.
let clientModule: Promise<typeof import("./lib/supabase")> | null = null;
export async function loadAuthClient() {
  // Share one request, but let a failed download be retried later.
  clientModule ??= import("./lib/supabase").catch(error => { clientModule = null; throw error; });
  const { supabase } = await clientModule;
  if (!supabase) throw new Error("Authentication is not configured.");
  return supabase;
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : typeof error === "object" && error && "message" in error
    ? String(error.message) : "Unable to connect. Please try again.";
}

// Reuse a callback exchange during StrictMode remounts. Auth codes are single use.
let callbackExchange: Promise<{ invitation: boolean; recovery: boolean }> | null = null;
let callbackKey = "";
let callbackRecoveryObserved = false;
function exchangeCallback() {
  const url = new URL(window.location.href);
  // Supabase appends #access_token even when redirect_to already has a hash route.
  // Accept existing emailed links as well as ordinary root-fragment callbacks.
  const fragment = url.hash.replace(/^#/, "").replace(/^auth\/callback[#?]/, "");
  const fragmentParams = new URLSearchParams(fragment.includes("?") ? fragment.split("?").slice(1).join("?") : fragment);
  const code = url.searchParams.get("code") || fragmentParams.get("code");
  const error = url.searchParams.get("error_description") || fragmentParams.get("error_description");
  const accessToken = fragmentParams.get("access_token");
  const refreshToken = fragmentParams.get("refresh_token");
  if (!code && !accessToken && !refreshToken && !error) return null;
  const key = code || accessToken || error || "";
  if (callbackExchange && callbackKey === key) return callbackExchange;
  callbackKey = key;
  callbackRecoveryObserved = false;
  callbackExchange = (async () => {
    try {
      if (error) throw new Error(error);
      const supabase = await loadAuthClient();
      if (code) {
        const { data, error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);
        if (exchangeError) throw exchangeError;
        if (!data.session) throw new Error("This link has expired. Please request another one.");
        return { invitation: false, recovery: callbackRecoveryObserved };
      }
      if (!accessToken || !refreshToken) throw new Error("This link is incomplete. Please request another one.");
      const { data, error: exchangeError } = await supabase.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
      if (exchangeError) throw exchangeError;
      if (!data.session) throw new Error("This link has expired. Please request another one.");
      // Supabase validates the supplied tokens; a hash route alone never grants a session.
      return { invitation: fragmentParams.get("type") === "invite", recovery: fragmentParams.get("type") === "recovery" };
    } finally {
      url.searchParams.delete("code");
      url.searchParams.delete("error");
      url.searchParams.delete("error_code");
      url.searchParams.delete("error_description");
      url.hash = "auth/callback";
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new HashChangeEvent("hashchange"));
    }
  })();
  return callbackExchange;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(backendConfigured);
  const [staffRole, setStaffRole] = useState<StaffRole>(null);
  const [adminVerified, setAdminVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [callbackPending, setCallbackPending] = useState(false);
  const [callbackError, setCallbackError] = useState<string | null>(null);
  const [recoverySession, setRecoverySession] = useState(false);
  const [invitationSession, setInvitationSession] = useState(false);
  const generation = useRef(0);
  const mounted = useRef(true);
  const sessionUserId = useRef<string | null>(null);
  const resolvedUserId = useRef<string | null>(null);
  const applySession = useCallback(async (next: Session | null, version: number) => {
    if (!mounted.current || version !== generation.current) return;
    const background = !!next && resolvedUserId.current === next.user.id;
    setSession(next);
    if (!background) {
      resolvedUserId.current = null;
      setStaffRole(null);
      setAdminVerified(false);
    }
    setError(null);
    if (!next || !backendConfigured) { setLoading(false); return; }
    if (!background) setLoading(true);
    try {
      const supabase = await loadAuthClient();
      const [roleResult, access] = await Promise.all([
        supabase.rpc("get_my_staff_role"),
        supabase.rpc("get_my_staff_access"),
      ]);
      if (roleResult.error) throw roleResult.error;
      if (!mounted.current || version !== generation.current) return;
      const role = roleResult.data;
      if (!mounted.current || version !== generation.current) return;
      if (access.error) throw access.error;
      resolvedUserId.current = next.user.id;
      setAdminVerified((role === "owner" || role === "operator") && access.data === true);
      setStaffRole(role === "owner" || role === "operator" ? role : null);
    } catch (err) {
      if (mounted.current && version === generation.current) {
        resolvedUserId.current = null;
        setStaffRole(null); setAdminVerified(false); setError(messageOf(err));
      }
    } finally {
      if (mounted.current && version === generation.current) setLoading(false);
    }
  }, []);

  const refreshAuth = useCallback(async () => {
    if (!backendConfigured) return;
    const version = ++generation.current;
    if (!resolvedUserId.current) setLoading(true);
    try {
      const supabase = await loadAuthClient();
      const { data, error: sessionError } = await supabase.auth.getSession();
      if (version !== generation.current || !mounted.current) return;
      if (sessionError) throw sessionError;
      await applySession(data.session, version);
    } catch (err) {
      if (version === generation.current && mounted.current) {
        resolvedUserId.current = null;
        setStaffRole(null); setAdminVerified(false); setError(messageOf(err)); setLoading(false);
      }
    }
  }, [applySession]);

  useEffect(() => {
    mounted.current = true;
    if (!backendConfigured) return () => { mounted.current = false; };
    let active = true;
    let subscription: { unsubscribe: () => void } | null = null;
    loadAuthClient().then(client => {
      if (!active) return;
      ({ data: { subscription } } = client.auth.onAuthStateChange((event, next) => {
        const version = ++generation.current;
        if (sessionUserId.current !== (next?.user.id ?? null)) {
          setRecoverySession(false); setInvitationSession(false);
        }
        sessionUserId.current = next?.user.id ?? null;
        if (event === "PASSWORD_RECOVERY") { callbackRecoveryObserved = true; setRecoverySession(true); }
        if (event === "SIGNED_OUT") { setRecoverySession(false); setInvitationSession(false); }
        // Same-account refreshes keep the workspace visible while access is rechecked.
        // Account changes and sign-out clear permissions before asynchronous work.
        setSession(next);
        if (!next || resolvedUserId.current !== next.user.id) {
          resolvedUserId.current = null;
          setStaffRole(null);
          setAdminVerified(false);
          setLoading(Boolean(next));
        }
        // Do not await other auth calls inside the auth event callback (client lock).
        window.setTimeout(() => { void applySession(next, version); }, 0);
      }));
      const callback = exchangeCallback();
      if (callback) {
        setCallbackPending(true);
        callback.then(result => {
          if (!mounted.current) return;
          if (result.recovery) { setRecoverySession(true); window.location.hash = "reset-password"; }
          else if (result.invitation) { setInvitationSession(true); window.location.hash = "set-password"; }
          else { setRecoverySession(false); setInvitationSession(false); window.location.hash = "dashboard"; }
        }).catch(err => {
          if (mounted.current) setCallbackError(messageOf(err));
        }).finally(() => {
          if (mounted.current) { setCallbackPending(false); void refreshAuth(); }
        });
      } else void refreshAuth();
    }).catch(err => {
      if (active) { setError(messageOf(err)); setLoading(false); }
    });
    return () => {
      active = false;
      mounted.current = false;
      ++generation.current;
      subscription?.unsubscribe();
    };
  }, [applySession, refreshAuth]);

  useEffect(() => {
    if (!backendConfigured || !session || !staffRole) return;
    let active = true;
    const check = async () => {
      try {
        const client = await loadAuthClient();
        const { data, error: checkError } = await client.rpc('get_my_staff_access');
        if (active) setAdminVerified(!checkError && data === true);
      } catch { if (active) setAdminVerified(false); }
    };
    const timer = window.setInterval(() => { void check(); }, 30000);
    const visible = () => { if (document.visibilityState === 'visible') void check(); };
    document.addEventListener('visibilitychange', visible);
    return () => { active = false; window.clearInterval(timer); document.removeEventListener('visibilitychange', visible); };
  }, [session?.access_token, staffRole]);

  const signOut = useCallback(async () => {
    if (!backendConfigured) return;
    const supabase = await loadAuthClient();
    const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
    if (signOutError) { setError(signOutError.message); throw signOutError; }
    ++generation.current;
    resolvedUserId.current = null;
    setSession(null); setStaffRole(null);  setError(null);
    setAdminVerified(false);
    setRecoverySession(false); setInvitationSession(false); setLoading(false);
  }, []);
  return <AuthContext.Provider value={{ user: session?.user ?? null, session, loading, staffRole, adminVerified, error,
    callbackPending, callbackError, recoverySession, invitationSession, signOut, refreshAuth,
    clearRecovery: () => { setRecoverySession(false); setInvitationSession(false); },
  }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
