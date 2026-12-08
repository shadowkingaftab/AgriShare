import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import "./RentalDialog.css";
import { authService } from "../../services/auth.service";
import type { User } from "../../services/auth.service";
import { bookingService } from "../../services/booking.service";
import type { Booking } from "../../services/booking.service";
import { ApiError } from "../../services/http";
import type { MachineSummary } from "../../services/search.service";
import { walletService } from "../../services/wallet.service";
import type { Wallet } from "../../services/wallet.service";

type Props = {
  machine: MachineSummary;
  onClose: () => void;
};

type Step = "schedule" | "review" | "confirmed";
type AuthMode = "login" | "register";

const demoCredit = 500_000;

const toLocalDateTime = (date: Date) => {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
};

const formatRupees = (minorUnits: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(minorUnits / 100);

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : "The request could not be completed";

export function RentalDialog({ machine, onClose }: Props) {
  const [initialTimes] = useState(() => {
    const start = new Date();
    start.setMinutes(0, 0, 0);
    start.setHours(start.getHours() + 1);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    return { start: toLocalDateTime(start), end: toLocalDateTime(end) };
  });
  const [startTime, setStartTime] = useState(initialTimes.start);
  const [endTime, setEndTime] = useState(initialTimes.end);
  const [step, setStep] = useState<Step>("schedule");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [user, setUser] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [booking, setBooking] = useState<Booking | null>(null);
  const [hasToken] = useState(() => Boolean(localStorage.getItem("agrishare_token")));
  const [authLoading, setAuthLoading] = useState(hasToken);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const minStartTime = toLocalDateTime(new Date(now + 60_000));

  useEffect(() => {
    if (!hasToken) return;

    let active = true;
    void Promise.all([authService.getMe(), walletService.getWallet()])
      .then(([currentUser, currentWallet]) => {
        if (!active) return;
        setUser(currentUser);
        setWallet(currentWallet);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (cause instanceof ApiError && cause.status === 401) {
          authService.logout();
          setError("Your session expired. Sign in again to continue.");
        } else {
          setError(errorMessage(cause));
        }
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, [hasToken]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const startMs = new Date(startTime).getTime();
  const endMs = new Date(endTime).getTime();
  const validTimeRange =
    Number.isFinite(startMs) &&
    Number.isFinite(endMs) &&
    startMs > now &&
    endMs > startMs;
  const hours = validTimeRange
    ? Math.ceil((endMs - startMs) / 3_600_000)
    : 0;
  const total = machine.dailyRate * hours;

  const authenticate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError("");

    try {
      if (authMode === "register") {
        await authService.register({ name, email, password, role: "FARMER" });
      }
      const signedInUser = await authService.login({ email, password });
      const currentWallet = await walletService.getWallet();
      setUser(signedInUser);
      setWallet(currentWallet);
    } catch (cause: unknown) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  const addDemoCredit = async () => {
    setBusy(true);
    setError("");
    try {
      const updatedWallet = await walletService.topupWallet(demoCredit);
      setWallet(updatedWallet);
    } catch (cause: unknown) {
      setError(errorMessage(cause));
    } finally {
      setBusy(false);
    }
  };

  const confirmBooking = async () => {
    if (!validTimeRange) {
      setError("Choose a future start time and an end time after it.");
      return;
    }
    if (!wallet || wallet.balance < total) {
      setError("Your wallet balance is not enough to confirm this booking.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const createdBooking = await bookingService.createBooking({
        machineId: machine.id,
        startTime: new Date(startTime).toISOString(),
        endTime: new Date(endTime).toISOString(),
      });
      setBooking(createdBooking);
      setStep("confirmed");
    } catch (cause: unknown) {
      setError(errorMessage(cause));
      if (cause instanceof ApiError && cause.status === 402) {
        try {
          setWallet(await walletService.getWallet());
        } catch (walletError: unknown) {
          setError(errorMessage(walletError));
        }
      }
    } finally {
      setBusy(false);
    }
  };

  const signOut = () => {
    authService.logout();
    setUser(null);
    setWallet(null);
    setError("");
  };

  return (
    <div
      className="rental-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="rental-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="rental-title"
      >
        <header className="rental-header">
          <div>
            <p className="rental-eyebrow">MACHINE RENTAL</p>
            <h2 id="rental-title">
              {step === "confirmed" ? "Booking requested" : machine.name}
            </h2>
          </div>
          <button
            className="rental-close"
            type="button"
            aria-label="Close rental dialog"
            onClick={onClose}
          >
            ×
          </button>
        </header>

        <div className="rental-machine">
          <span>{machine.ownerName ? `Listed by ${machine.ownerName}` : "Local owner"}</span>
          <strong>{formatRupees(machine.dailyRate)} / hour</strong>
        </div>

        {step === "schedule" && (
          <form
            className="rental-form"
            onSubmit={(event) => {
              event.preventDefault();
              if (!validTimeRange) {
                setError("Choose a future start time and an end time after it.");
                return;
              }
              setError("");
              setStep("review");
            }}
          >
            <label>
              Rental starts
              <input
                type="datetime-local"
                required
                min={minStartTime}
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
              />
            </label>
            <label>
              Rental ends
              <input
                type="datetime-local"
                required
                min={startTime}
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
              />
            </label>
            <p className="rental-hint">
              The backend bills in whole hours; any partial hour is rounded up.
            </p>
            {error && <p className="rental-error" role="alert">{error}</p>}
            <button className="rental-primary" type="submit" disabled={!validTimeRange}>
              Review bill <span>→</span>
            </button>
          </form>
        )}

        {step === "review" && (
          <div className="rental-review">
            <div className="rental-bill" aria-label="Rental bill estimate">
              <div className="rental-bill-row">
                <span>Start</span>
                <strong>{new Date(startTime).toLocaleString()}</strong>
              </div>
              <div className="rental-bill-row">
                <span>End</span>
                <strong>{new Date(endTime).toLocaleString()}</strong>
              </div>
              <div className="rental-bill-row">
                <span>Rental time</span>
                <strong>{hours} {hours === 1 ? "hour" : "hours"}</strong>
              </div>
              <div className="rental-bill-row">
                <span>{formatRupees(machine.dailyRate)} × {hours} hours</span>
                <strong>{formatRupees(total)}</strong>
              </div>
              <div className="rental-bill-row">
                <span>Additional fees</span>
                <strong>{formatRupees(0)}</strong>
              </div>
              <div className="rental-bill-row rental-bill-total">
                <span>Total due</span>
                <strong>{formatRupees(total)}</strong>
              </div>
            </div>

            {authLoading ? (
              <p className="rental-hint" role="status">Checking your account…</p>
            ) : user && wallet ? (
              <div className="rental-account">
                <div className="rental-wallet">
                  <span>Signed in as {user.name || user.email}</span>
                  <strong>Wallet balance: {formatRupees(wallet.balance)}</strong>
                </div>
                {wallet.balance < total && (
                  <p className="rental-hint">
                    Add funds to your wallet before booking. Real card payments
                    are not configured for this demo.
                  </p>
                )}
                {import.meta.env.DEV && wallet.balance < total && (
                  <button
                    className="rental-secondary"
                    type="button"
                    disabled={busy}
                    onClick={() => void addDemoCredit()}
                  >
                    Add ₹5,000 demo credit
                  </button>
                )}
                <button
                  className="rental-primary"
                  type="button"
                  disabled={busy || wallet.balance < total}
                  onClick={() => void confirmBooking()}
                >
                  {busy ? "Submitting…" : "Confirm booking request"}
                </button>
                <p className="rental-hint">
                  Your payment is held in your wallet until the machine owner
                  accepts or rejects this request.
                </p>
                <button className="rental-text-button" type="button" onClick={signOut}>
                  Sign out
                </button>
              </div>
            ) : (
              <form className="rental-form" onSubmit={(event) => void authenticate(event)}>
                <h3>{authMode === "login" ? "Sign in to continue" : "Create a farmer account"}</h3>
                {authMode === "register" && (
                  <label>
                    Name
                    <input
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  </label>
                )}
                <label>
                  Email
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </label>
                <label>
                  Password
                  <input
                    type="password"
                    autoComplete={authMode === "login" ? "current-password" : "new-password"}
                    minLength={authMode === "register" ? 8 : 1}
                    required
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </label>
                {error && <p className="rental-error" role="alert">{error}</p>}
                <button className="rental-primary" type="submit" disabled={busy}>
                  {busy
                    ? "Please wait…"
                    : authMode === "login"
                      ? "Sign in"
                      : "Create account"}
                </button>
                <button
                  className="rental-text-button"
                  type="button"
                  onClick={() => {
                    setAuthMode(authMode === "login" ? "register" : "login");
                    setError("");
                  }}
                >
                  {authMode === "login"
                    ? "New to AgriShare? Create an account"
                    : "Already have an account? Sign in"}
                </button>
              </form>
            )}

            {!authLoading && user && error && (
              <p className="rental-error" role="alert">{error}</p>
            )}
            <button
              className="rental-text-button"
              type="button"
              onClick={() => {
                setError("");
                setStep("schedule");
              }}
            >
              Change rental time
            </button>
          </div>
        )}

        {step === "confirmed" && booking && (
          <div className="rental-confirmed">
            <p className="rental-success-mark" aria-hidden="true">✓</p>
            <h3>Booking request #{booking.id}</h3>
            <p>
              Your request for {booking.machineName} is <strong>{booking.status.toLowerCase()}</strong>.
              The owner must accept it before the rental is confirmed.
            </p>
            <div className="rental-bill">
              <div className="rental-bill-row">
                <span>Rental period</span>
                <strong>
                  {new Date(booking.startTime).toLocaleString()} –{" "}
                  {new Date(booking.endTime).toLocaleString()}
                </strong>
              </div>
              <div className="rental-bill-row rental-bill-total">
                <span>Amount held</span>
                <strong>{formatRupees(booking.totalPaid)}</strong>
              </div>
            </div>
            <button className="rental-primary" type="button" onClick={onClose}>
              Done
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
