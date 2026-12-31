import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import {
  authenticateUser,
  createUser,
  getRememberedUsername,
  setRememberedUsername,
} from "../data/storage";
import type { LanguageCode, Translations } from "../i18n/translations";
import { LanguageSelect } from "./LanguageSelect";
import { AgroMaxxBrandMark } from "./ServiceLogos";

export type AuthTab = "login" | "signup" | "admin";

interface AuthPageProps {
  t: Translations;
  language: LanguageCode;
  onLanguageChange: (code: LanguageCode) => void;
  initialTab?: AuthTab;
  onBack: () => void;
  onAuthSuccess: (session: {
    username: string;
    role: "user" | "admin";
    adminToken?: string;
  }) => void;
}

export function AuthPage({
  t,
  language,
  onLanguageChange,
  initialTab = "login",
  onBack,
  onAuthSuccess,
}: AuthPageProps) {
  const [tab, setTab] = useState<AuthTab>(initialTab);

  // Login form state
  const [loginUsername, setLoginUsername] = useState(() =>
    getRememberedUsername()
  );
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loginMessage, setLoginMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Sign up form state
  const [signupUsername, setSignupUsername] = useState("");
  const [signupPassword, setSignupPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [signupMessage, setSignupMessage] = useState<{
    type: "error" | "success";
    text: string;
    hint?: string;
  } | null>(null);
  const [signupLoading, setSignupLoading] = useState(false);

  // Admin form state
  const [adminUsername, setAdminUsername] = useState("admin");
  const [adminPassword, setAdminPassword] = useState("");
  const [adminConfigured, setAdminConfigured] = useState<boolean | null>(null);
  const [canClaimInitialSetup, setCanClaimInitialSetup] = useState(false);
  const [adminMessage, setAdminMessage] = useState<{
    type: "error" | "success";
    text: string;
  } | null>(null);
  const [adminLoading, setAdminLoading] = useState(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    let active = true;
    fetch("/api/admin/status")
      .then((res) => res.json())
      .then((data: { configured?: boolean; canClaimInitialSetup?: boolean }) => {
        if (active) {
          setAdminConfigured(Boolean(data.configured));
          setCanClaimInitialSetup(Boolean(data.canClaimInitialSetup));
        }
      })
      .catch(() => {
        if (active) {
          setAdminConfigured(null);
          setCanClaimInitialSetup(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleLoginSubmit(e: FormEvent) {
    e.preventDefault();
    setLoginMessage(null);

    if (!loginUsername.trim() || !loginPassword) {
      setLoginMessage({ type: "error", text: t.auth.errRequired });
      return;
    }

    setLoginLoading(true);
    try {
      const result = await authenticateUser(loginUsername, loginPassword);
      if (result.ok) {
        setRememberedUsername(rememberMe ? result.username : null);
        setLoginMessage({ type: "success", text: t.auth.loginSuccess });
        onAuthSuccess({ username: result.username, role: "user" });
      } else {
        setLoginMessage({ type: "error", text: t.auth.errInvalidLogin });
      }
    } finally {
      setLoginLoading(false);
    }
  }

  async function handleSignupSubmit(e: FormEvent) {
    e.preventDefault();
    setSignupMessage(null);

    if (signupPassword !== confirmPassword) {
      setSignupMessage({ type: "error", text: t.auth.errPasswordMismatch });
      return;
    }

    setSignupLoading(true);
    try {
      const result = await createUser(signupUsername, signupPassword);
      const key = result.messageKey.split(".")[1] as keyof Translations["auth"];
      const messageText = t.auth[key] || result.messageKey;
      if (result.ok) {
        setSignupMessage({
          type: "success",
          text: messageText,
          hint: t.auth.signupSuccessHint,
        });
        setLoginUsername(signupUsername.trim());
        setSignupUsername("");
        setSignupPassword("");
        setConfirmPassword("");
      } else {
        setSignupMessage({ type: "error", text: messageText });
      }
    } finally {
      setSignupLoading(false);
    }
  }

  async function handleAdminSubmit(e: FormEvent) {
    e.preventDefault();
    setAdminMessage(null);

    if (!adminUsername.trim() || !adminPassword) {
      setAdminMessage({ type: "error", text: t.auth.errRequired });
      return;
    }

    // Demo-only admin login for static hosting (GitHub Pages has no server).
    // These credentials are public and are NOT secure authentication.
    if (adminUsername.trim() === "shubham" && adminPassword === "shubham") {
      setAdminPassword("");
      onAuthSuccess({ username: "shubham", role: "admin" });
      return;
    }

    const endpoint = canClaimInitialSetup ? "/api/admin/setup" : "/api/admin/login";

    setAdminLoading(true);
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: adminUsername.trim(),
          password: adminPassword,
        }),
      });
      const data = (await response.json()) as {
        success?: boolean;
        token?: string;
        username?: string;
        error?: string;
      };

      if (response.ok && data.success && data.token) {
        setAdminConfigured(true);
        setCanClaimInitialSetup(false);
        setAdminMessage({
          type: "success",
          text: canClaimInitialSetup
            ? t.auth.adminSetupSuccess
            : t.auth.adminLoginSuccess,
        });
        setAdminPassword("");
        onAuthSuccess({
          username: data.username || adminUsername.trim(),
          role: "admin",
          adminToken: data.token,
        });
      } else {
        setAdminMessage({
          type: "error",
          text: data.error || t.auth.errInvalidLogin,
        });
      }
    } catch {
      setAdminMessage({ type: "error", text: t.auth.errServerUnreachable });
    } finally {
      setAdminLoading(false);
    }
  }

  return (
    <div className="relative min-h-screen flex flex-col overflow-hidden bg-gradient-to-br from-[#0e321e] via-[#1c6438] to-[#538b50] text-white">
      <img
        src="/src/assets/images/farm_auth_canopy_1798522135059.jpg"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        onError={(e) => {
          e.currentTarget.style.display = "none";
        }}
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-br from-[#0b2a19]/75 via-[#154d2b]/58 to-[#1f5e34]/70"
      />
      <div className="relative z-10 w-full max-w-5xl mx-auto px-4 sm:px-6 pt-5 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3 h-10 rounded-lg bg-white/15 hover:bg-white/25 border border-white/30 text-sm font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>{t.common.backToWelcome}</span>
        </button>

        <LanguageSelect
          value={language}
          onChange={onLanguageChange}
          label={t.common.language}
          variant="glass"
        />
      </div>

      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="text-center space-y-1.5">
            <div className="inline-flex items-center justify-center gap-3 text-4xl font-bold tracking-tight text-white">
              <AgroMaxxBrandMark size={48} />
              <span>{t.common.appName}</span>
            </div>
            <p className="text-xs font-medium tracking-[0.2em] text-[#dff5df]">
              {t.auth.brandSubtitle}
            </p>
            <h1 className="pt-2 text-xl font-semibold text-white">
              {t.auth.heading}
            </h1>
            <p className="text-sm text-[#e8f8ea]">{t.auth.subheading}</p>
          </div>

          <div className="bg-white text-[#14231a] rounded-2xl shadow-xl p-6 sm:p-7 space-y-5 border border-white/60">
            <div
              role="tablist"
              aria-label="Authentication tabs"
              className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#edf4ee]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === "login"}
                onClick={() => {
                  setTab("login");
                  setLoginMessage(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 h-10 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === "login"
                    ? "bg-white text-[#174d2b] shadow-sm"
                    : "text-[#4a6353] hover:text-[#174d2b]"
                }`}
              >
                <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.auth.loginTab}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={tab === "signup"}
                onClick={() => {
                  setTab("signup");
                  setSignupMessage(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 h-10 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === "signup"
                    ? "bg-white text-[#174d2b] shadow-sm"
                    : "text-[#4a6353] hover:text-[#174d2b]"
                }`}
              >
                <UserPlus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.auth.signupTab}</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={tab === "admin"}
                onClick={() => {
                  setTab("admin");
                  setAdminMessage(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 h-10 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  tab === "admin"
                    ? "bg-white text-[#174d2b] shadow-sm"
                    : "text-[#4a6353] hover:text-[#174d2b]"
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>{t.auth.adminTab}</span>
              </button>
            </div>

            {tab === "login" && (
              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <h2 className="text-lg font-semibold text-[#174d2b] text-center">
                  {t.auth.loginTitle}
                </h2>

                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-sm font-medium text-[#2b4234] mb-1.5"
                  >
                    {t.auth.username}
                  </label>
                  <input
                    id="login-username"
                    type="text"
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder={t.auth.usernamePlaceholder}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] placeholder:text-[#788f80] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-sm font-medium text-[#2b4234] mb-1.5"
                  >
                    {t.auth.password}
                  </label>
                  <div className="relative">
                    <input
                      id="login-password"
                      type={showLoginPassword ? "text" : "password"}
                      autoComplete="current-password"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      placeholder={t.auth.passwordPlaceholder}
                      className="w-full h-11 pl-3.5 pr-11 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] placeholder:text-[#788f80] text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      aria-label={t.auth.showPassword}
                      className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded text-[#4f6959] hover:text-[#174d2b] cursor-pointer"
                    >
                      {showLoginPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-sm text-[#3c5244] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 accent-[#176236] rounded"
                  />
                  <span>{t.auth.rememberMe}</span>
                </label>

                {loginMessage && (
                  <p
                    role="alert"
                    className={`text-sm rounded-lg px-3.5 py-2.5 border ${
                      loginMessage.type === "error"
                        ? "bg-red-50 border-red-200 text-red-800"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    }`}
                  >
                    {loginMessage.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loginLoading}
                  className="w-full h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  {loginLoading ? t.auth.signingIn : t.auth.loginButton}
                </button>

                <p className="text-xs text-[#5b7163] text-center leading-relaxed">
                  {t.auth.demoAccountNotice}
                </p>
              </form>
            )}

            {tab === "signup" && (
              <form onSubmit={handleSignupSubmit} className="space-y-4">
                <h2 className="text-lg font-semibold text-[#174d2b] text-center">
                  {t.auth.signupTitle}
                </h2>

                <div className="rounded-lg bg-[#f1f7f2] border border-[#d6e5d9] px-3.5 py-2.5 text-xs text-[#2f4d3a] leading-relaxed">
                  {t.auth.demoAccountNotice}
                </div>

                <div>
                  <label
                    htmlFor="signup-username"
                    className="block text-sm font-medium text-[#2b4234] mb-1.5"
                  >
                    {t.auth.username}
                  </label>
                  <input
                    id="signup-username"
                    type="text"
                    autoComplete="username"
                    value={signupUsername}
                    onChange={(e) => setSignupUsername(e.target.value)}
                    placeholder={t.auth.chooseUsernamePlaceholder}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] placeholder:text-[#788f80] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-password"
                    className="block text-sm font-medium text-[#2b4234] mb-1.5"
                  >
                    {t.auth.password}
                  </label>
                  <input
                    id="signup-password"
                    type="password"
                    autoComplete="new-password"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    placeholder={t.auth.minPasswordPlaceholder}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] placeholder:text-[#788f80] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="signup-confirm"
                    className="block text-sm font-medium text-[#2b4234] mb-1.5"
                  >
                    {t.auth.confirmPassword}
                  </label>
                  <input
                    id="signup-confirm"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t.auth.confirmPasswordPlaceholder}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] placeholder:text-[#788f80] text-sm"
                  />
                </div>

                {signupMessage && (
                  <div
                    role="alert"
                    className={`text-sm rounded-lg px-3.5 py-2.5 border space-y-1 ${
                      signupMessage.type === "error"
                        ? "bg-red-50 border-red-200 text-red-800"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    }`}
                  >
                    <p>{signupMessage.text}</p>
                    {signupMessage.hint && (
                      <p className="text-xs opacity-90">{signupMessage.hint}</p>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={signupLoading}
                  className="w-full h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  {signupLoading ? t.auth.signingIn : t.auth.signupButton}
                </button>
              </form>
            )}

            {tab === "admin" && (
              <form onSubmit={handleAdminSubmit} className="space-y-4">
                <h2 className="text-lg font-semibold text-[#174d2b] text-center">
                  {canClaimInitialSetup ? t.auth.adminSetupTitle : t.auth.adminTitle}
                </h2>

                <p className="text-xs text-[#425c4c] bg-[#f1f7f2] border border-[#d6e5d9] rounded-lg px-3.5 py-2.5 leading-relaxed">
                  {canClaimInitialSetup
                    ? t.auth.adminSetupDesc
                    : t.auth.adminServerNotice}
                </p>

                {adminConfigured === false && !canClaimInitialSetup && (
                  <p className="text-xs bg-amber-50 border border-amber-200 text-amber-900 rounded-lg px-3.5 py-2.5 leading-relaxed">
                    {t.auth.adminNotConfiguredHint}
                  </p>
                )}

                <div>
                  <label
                    htmlFor="admin-username"
                    className="block text-sm font-medium text-[#2b4234] mb-1.5"
                  >
                    {t.auth.adminUsername}
                  </label>
                  <input
                    id="admin-username"
                    type="text"
                    autoComplete="username"
                    value={adminUsername}
                    onChange={(e) => setAdminUsername(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] text-sm"
                  />
                </div>

                <div>
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-medium text-[#2b4234] mb-1.5"
                  >
                    {t.auth.adminPassword}
                  </label>
                  <input
                    id="admin-password"
                    type="password"
                    autoComplete={canClaimInitialSetup ? "new-password" : "current-password"}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder={
                      canClaimInitialSetup
                        ? t.auth.minPasswordPlaceholder
                        : t.auth.passwordPlaceholder
                    }
                    className="w-full h-11 px-3.5 rounded-lg border border-[#c9dacd] bg-white text-[#14231a] placeholder:text-[#788f80] text-sm"
                  />
                </div>

                {adminMessage && (
                  <p
                    role="alert"
                    className={`text-sm rounded-lg px-3.5 py-2.5 border ${
                      adminMessage.type === "error"
                        ? "bg-red-50 border-red-200 text-red-800"
                        : "bg-emerald-50 border-emerald-200 text-emerald-800"
                    }`}
                  >
                    {adminMessage.text}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={adminLoading}
                  className="w-full h-11 rounded-lg bg-gradient-to-r from-[#176236] to-[#269650] hover:from-[#124d2b] hover:to-[#1e7a44] disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
                >
                  {adminLoading
                    ? t.auth.signingIn
                    : canClaimInitialSetup
                    ? t.auth.adminSetupButton
                    : t.auth.adminLoginButton}
                </button>
              </form>
            )}
          </div>

          <footer className="text-center text-xs text-[#ddf2df] space-y-1">
            <p>{t.common.copyright}</p>
            <p>{t.common.motto}</p>
          </footer>
        </div>
      </main>
    </div>
  );
}
