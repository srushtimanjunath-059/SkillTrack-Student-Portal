import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { api, type AuthUser, type RecordItem, type SyncPayload } from "./api";

function Icon({
  name = "arrow",
  size = 20,
  ...props
}: {
  name?: string;
  size?: number;
  className?: string;
}) {
  const paths: Record<string, ReactNode> = {
    arrow: (
      <>
        <path d="M4 12h16m-6-6 6 6-6 6" />
      </>
    ),
    grid: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </>
    ),
    search: (
      <>
        <circle cx="10.5" cy="10.5" r="6.5" />
        <path d="m16 16 4.5 4.5" />
      </>
    ),
    briefcase: (
      <>
        <rect x="3" y="7" width="18" height="14" rx="3" />
        <path d="M8 7V4h8v3M3 12c6 4 12 4 18 0m-9 0v4" />
      </>
    ),
    bolt: <path d="m13 2-9 12h7l-1 8 10-13h-8z" />,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 5 7 7-7 7" />,
    eye: (
      <>
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7S2 12 2 12Z" />
        <circle cx="12" cy="12" r="3" />
      </>
    ),
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <path d="m3 6 9 7 9-7" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="3" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3" />
      </>
    ),
    star: <path d="m12 3 2.8 5.8 6.4.9-4.6 4.5 1.1 6.4-5.7-3-5.7 3 1.1-6.4-4.6-4.5 6.4-.9Z" />,
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="3" />
        <path d="M7 3v4m10-4v4M3 11h18m-14 4h2m4 0h2m-8 3h2" />
      </>
    ),
    bell: (
      <>
        <path d="M5 10a7 7 0 0 1 14 0c0 6 2 6 2 7H3c0-1 2-1 2-7m5 10h4" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="7" r="4" />
        <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="m9 3 1-1h4l1 3 3 1 3 3v5l-3 2-1 4-4 2-4-2-3-1-3-4V9l3-2 1-4Z" />
      </>
    ),
    target: (
      <>
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="5" />
        <circle cx="12" cy="12" r="1" />
      </>
    ),
    road: (
      <>
        <path d="M6 21V5a2 2 0 1 1 4 0v14a2 2 0 1 0 4 0V5a2 2 0 1 1 4 0v16" />
      </>
    ),
    book: (
      <>
        <path d="M12 5C8 2 3 4 3 4v16s5-2 9 1c4-3 9-1 9-1V4s-5-2-9 1Zm0 0v16" />
      </>
    ),
    plus: <path d="M12 5v14M5 12h14" />,
    close: <path d="m6 6 12 12M6 18 18 6" />,
    edit: (
      <>
        <path d="m15 4 5 5M4 20l5-1L21 7l-5-5L4 14Z" />
      </>
    ),
    trash: (
      <>
        <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7" />
      </>
    ),
    pin: (
      <>
        <path d="M19 10c0 5-7 12-7 12S5 15 5 10a7 7 0 0 1 14 0Z" />
        <circle cx="12" cy="10" r="2" />
      </>
    ),
    bookmark: <path d="M6 3h12v18l-6-4-6 4Z" />,
    logout: (
      <>
        <path d="M9 3H4v18h5m5-14 5 5-5 5m-6-5h13" />
      </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    shield: (
      <>
        <path d="m12 2 9 4v6c0 6-9 10-9 10S3 18 3 12V6Z" />
        <path d="m8 12 3 3 5-6" />
      </>
    ),
    globe: (
      <>
        <circle cx="12" cy="12" r="9" />
        <ellipse cx="12" cy="12" rx="4" ry="9" />
        <path d="M3 12h18" />
      </>
    ),
    filter: <path d="M3 5h18M6 12h12M10 19h4" />,
    chart: (
      <>
        <path d="M4 3v18h17M8 16v-5m5 5V6m5 10V9" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      {paths[name] || paths.star}
    </svg>
  );
}
const Logo = () => (
  <div className="brand">
    <span className="logo-mark">
      <svg width="23" height="25" viewBox="0 0 24 26" fill="none">
        <path
          d="m4 18 6-5 5 3 6-10M15 6h6v6"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M4 11V7m6 2V3M4 23h16" stroke="white" strokeWidth="2.3" strokeLinecap="round" />
      </svg>
    </span>
    SkillTrack<span className="brand-dot">.</span>
  </div>
);
const Button = ({
  children,
  onClick,
  secondary = false,
  type = "button",
  className = "",
  disabled = false,
}: {
  children: ReactNode;
  onClick?: () => void;
  secondary?: boolean;
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
}) => (
  <button
    type={type}
    disabled={disabled}
    className={`btn ${secondary ? "secondary" : "primary"} ${className}`}
    onClick={onClick}
  >
    {children}
  </button>
);
const Badge = ({ children, color = "violet" }: { children: ReactNode; color?: string }) => (
  <span className={`badge ${color}`}>{children}</span>
);
const Progress = ({ value = 65 }: { value?: number }) => (
  <div className="progress">
    <span style={{ width: `${value}%` }} />
  </div>
);
const emptyWorkspace: Record<string, RecordItem[]> = {
  Internships: [],
  Hackathons: [],
  Skills: [],
  "Goals & Milestones": [],
  Calendar: [],
};
const nav = [
  ["Dashboard", "grid"],
  ["Opportunities", "search"],
  ["Internships", "briefcase"],
  ["Hackathons", "bolt"],
  ["My Applications", "book"],
  ["Skills", "chart"],
  ["Career Roadmap", "road"],
  ["Goals & Milestones", "target"],
  ["Calendar", "calendar"],
  ["Recommendations", "star"],
  ["Notifications", "bell"],
];

function Login({
  enter,
  demoEnter,
  register,
  forgot,
  home,
}: {
  enter: (identifier: string, password: string) => Promise<void>;
  demoEnter: () => Promise<void>;
  register: () => void;
  forgot: () => void;
  home: () => void;
}) {
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  return (
    <div className="auth-page">
      <section className="auth-left">
        <button className="brand-button" onClick={home}>
          <Logo />
        </button>
        <div className="auth-form-wrap">
          <div className="eyebrow">
            <span /> YOUR NEXT CHAPTER STARTS HERE
          </div>
          <h1>
            Welcome back<span className="heading-dot">.</span>
          </h1>
          <p className="auth-sub">Your next opportunity is one step closer.</p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              setError("");
              setSubmitting(true);
              try {
                await enter(identifier, password);
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : "Unable to log in. Please try again."
                );
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <label htmlFor="login-email">Username or email</label>
            <div className="input-icon">
              <Icon name="mail" size={19} />
              <input
                id="login-email"
                type="text"
                placeholder="Enter your username or email"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
              />
            </div>
            <div className="label-row">
              <label htmlFor="password">Password</label>
              <button type="button" className="text-link" onClick={forgot}>
                Forgot password?
              </button>
            </div>
            <div className="input-icon">
              <Icon name="lock" size={19} />
              <input
                id="password"
                type={show ? "text" : "password"}
                placeholder="Enter your password"
                required
                minLength={6}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                <Icon name="eye" size={19} />
              </button>
            </div>
            <label className="checkbox-label">
              <input type="checkbox" /> Remember me for 30 days
            </label>
            {error && <p className="form-note">{error}</p>}
            <Button type="submit" className="login-button" disabled={submitting}>
              {submitting ? "Logging in…" : "Log in"} <Icon name="arrow" size={18} />
            </Button>
          </form>
          <div className="or-divider">
            <span />
            or take a look around
            <span />
          </div>
          <Button
            secondary
            className="demo-button"
            disabled={submitting}
            onClick={async () => {
              setError("");
              setSubmitting(true);
              try {
                await demoEnter();
              } catch (err) {
                setError(
                  err instanceof Error ? err.message : "Unable to start demo session."
                );
              } finally {
                setSubmitting(false);
              }
            }}
          >
            <Icon name="grid" size={17} />
            Explore demo <Icon name="arrow" size={17} />
          </Button>
          <p className="signup-text">
            New to SkillTrack?{" "}
            <button className="text-link" onClick={register}>
              Create an account <span>↗</span>
            </button>
          </p>
          <div className="secure-note">
            <Icon name="shield" size={14} /> Your ambition is personal. Your data stays private.
          </div>
        </div>
        <footer className="auth-footer">
          <span>© 2026 SkillTrack. All rights reserved.</span>
          <span>
            Built for your next big thing <span className="tiny-spark">✦</span>
          </span>
        </footer>
      </section>
      <section className="auth-art">
        <div className="art-grid" />
        <div className="art-top">
          <span className="little-pill">
            <span /> A LITTLE PROGRESS. EVERY DAY.
          </span>
          <span className="art-spark">✧</span>
        </div>
        <div className="art-head">
          <h2>
            Big ambitions.
            <br />
            Meet your <span>next step.</span>
          </h2>
          <p>
            Discover what’s out there. Build what’s in you.
            <br />
            Bring your future a little closer, every day.
          </p>
        </div>
        <div className="product-scene">
          <div className="orbit orbit-one" />
          <div className="orbit orbit-two" />
          <div className="mini-dashboard">
            <div className="mini-sidebar">
              <span className="mini-logo">
                s<span>↗</span>
              </span>
              {["grid", "search", "briefcase", "bolt", "book", "target"].map((i, n) => (
                <span className={n === 0 ? "active" : ""} key={i}>
                  <Icon name={i} size={16} />
                </span>
              ))}
              <div className="mini-user">AK</div>
            </div>
            <div className="mini-content">
              <div className="mini-top">
                <span>
                  My workspace <span className="muted">/ Dashboard</span>
                </span>
                <Icon name="bell" size={12} />
              </div>
              <div className="mini-greeting">
                Good morning, Alex <span>↗</span>
              </div>
              <p className="mini-description">Let's make a little more progress today.</p>
              <div className="mini-stats">
                {[
                  ["12", "Applications", "briefcase"],
                  ["08", "Skills growing", "chart"],
                  ["04", "Goals achieved", "target"],
                ].map(([n, t, i]) => (
                  <div key={t}>
                    <span className="mini-stat-icon">
                      <Icon name={i} size={13} />
                    </span>
                    <b>{n}</b>
                    <small>{t}</small>
                  </div>
                ))}
              </div>
              <div className="mini-section-title">
                Your growth, at a glance <span>This month⌄</span>
              </div>
              <div className="mini-chart">
                <div className="chart-lines" />
                <svg viewBox="0 0 300 90" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="chartFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#a89bfa" stopOpacity=".35" />
                      <stop offset="1" stopColor="#a89bfa" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 79C20 79 20 57 42 60S68 76 90 47s29 5 51-13 26 9 49-8 28 8 50-9 36 0 60-13V90H0Z"
                    fill="url(#chartFill)"
                  />
                  <path
                    d="M0 79C20 79 20 57 42 60S68 76 90 47s29 5 51-13 26 9 49-8 28 8 50-9 36 0 60-13"
                    fill="none"
                    stroke="#9682f1"
                    strokeWidth="2.7"
                  />
                </svg>
                <div className="chart-months">
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                  <span>Sun</span>
                </div>
              </div>
              <div className="mini-section-title">
                Made for your next move <span>View all →</span>
              </div>
              <div className="mini-opportunity">
                <div className="company-logo notion">N</div>
                <div>
                  <b>Product Design Intern</b>
                  <small>Notion · Remote</small>
                </div>
                <Badge color="green">94% match</Badge>
              </div>
            </div>
          </div>
          <div className="float-card opportunity-float">
            <span className="float-icon">
              <Icon name="briefcase" size={18} />
            </span>
            <div>
              <b>Your next opportunity?</b>
              <p>It’s closer than you think.</p>
            </div>
            <span className="green-dot" />
          </div>
          <div className="float-card goal-float">
            <span className="goal-tick">
              <Icon name="check" size={18} />
            </span>
            <div>
              <b>One step closer!</b>
              <p>Python milestone completed</p>
            </div>
            <span className="confetti">✧</span>
          </div>
          <div className="floating-star">✧</div>
        </div>
        <div className="art-bottom">
          <div className="avatars">
            <span>JS</span>
            <span>AM</span>
            <span>KL</span>
            <span>RN</span>
          </div>
          <div>
            <div className="rating">★★★★★</div>
            <p>For every learner. For every possibility.</p>
          </div>
        </div>
        <div className="art-footer">
          <Icon name="globe" size={15} />
          <span>Different paths. One place to grow.</span>
          <span className="page-dots">
            <b />
            <i />
            <i />
          </span>
        </div>
      </section>
    </div>
  );
}

function Registration({
  done,
  onRegister,
  back,
  reset = false,
}: {
  done: () => Promise<void> | void;
  onRegister: (payload: { email: string; password: string; name?: string }) => Promise<void>;
  back: () => void;
  reset?: boolean;
}) {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState("Undergraduate");
  const [manual, setManual] = useState(false);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountCreated, setAccountCreated] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [regError, setRegError] = useState("");
  const steps = reset
    ? ["Reset your password", "Check your inbox", "Choose a new password", "You’re all set"]
    : [
        "Create your account",
        "Verify your mobile",
        "Verify your email",
        "Your learning journey",
        "Find your institution",
        "Academic details",
        "You’re in. Let’s grow.",
      ];
  const field = (label: string, type = "text", placeholder = "") => (
    <label className="field" key={label}>
      {label}
      <input type={type} required placeholder={placeholder || label} />
    </label>
  );
  return (
    <div className="onboarding">
      <header>
        <Logo />
        <button className="text-link" onClick={back}>
          Back to login <Icon name="arrow" size={16} />
        </button>
      </header>
      <main className="onboard-card">
        <div className="eyebrow">
          {reset ? "ACCOUNT RECOVERY" : "A FUTURE THAT’S UNIQUELY YOURS"}
        </div>
        <div className="steps">
          {steps.map((_, i) => (
            <span key={i} className={i <= step ? "filled" : ""} />
          ))}
        </div>
        <p className="muted small">
          STEP {step + 1} OF {steps.length}
        </p>
        <h1>{steps[step]}</h1>
        <p className="muted">
          {step === steps.length - 1
            ? "Your next chapter starts with one small step."
            : "A little about you, so we can make SkillTrack yours."}
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setRegError("");
            if (!reset && step === 0 && !accountCreated) {
              if (password.length < 8) {
                setRegError("Password must be at least 8 characters long.");
                return;
              }
              if (password !== confirmPassword) {
                setRegError("Passwords do not match.");
                return;
              }
              setSubmitting(true);
              try {
                await onRegister({
                  email,
                  password,
                  name: fullName.trim() || username.trim() || undefined,
                });
                setAccountCreated(true);
                setStep(step + 1);
              } catch (err) {
                setRegError(err instanceof Error ? err.message : "Registration failed.");
              } finally {
                setSubmitting(false);
              }
              return;
            }
            if (step === steps.length - 1) {
              await done();
            } else {
              setStep(step + 1);
            }
          }}
        >
          <div className="form-grid">
            {reset ? (
              step === 0 ? (
                field("Email address", "email")
              ) : step === 1 ? (
                <>
                  <p className="full muted">
                    Demo verification — enter any six digits. No email is sent.
                  </p>
                  {field("Verification code", "text", "123456")}
                </>
              ) : step === 2 ? (
                <>
                  {field("New password", "password")}
                  {field("Confirm password", "password")}
                </>
              ) : (
                <div className="success-state">
                  <Icon name="check" size={48} />
                  <h3>Password reset preview complete</h3>
                  <p>This prototype has not changed an actual password.</p>
                </div>
              )
            ) : step === 0 ? (
              <>
                <label className="field">
                  Full name
                  <input
                    type="text"
                    required
                    placeholder="Full name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </label>
                <label className="field">
                  Username
                  <input
                    type="text"
                    required
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </label>
                <label className="field">
                  Mobile number
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                  />
                </label>
                <label className="field">
                  Email address
                  <input
                    type="email"
                    required
                    placeholder="Email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </label>
                <label className="field">
                  Password
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </label>
                <label className="field">
                  Confirm password
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="Confirm password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </label>
                <p className="full form-note">
                  Use at least 8 characters, with a number and a symbol.
                </p>
                {regError && <p className="full form-note">{regError}</p>}
              </>
            ) : step === 1 || step === 2 ? (
              <div className="full">
                <div className="otp-symbol">
                  <Icon name={step === 1 ? "shield" : "mail"} size={30} />
                </div>
                <p className="muted">
                  Demo verification: no {step === 1 ? "SMS" : "email"} is sent. Enter any six digits
                  to explore.
                </p>
                <input
                  className="otp-input"
                  required
                  pattern="[0-9]{6}"
                  maxLength={6}
                  placeholder="0 0 0 0 0 0"
                  aria-label="Six digit verification code"
                />
                <button
                  type="button"
                  className="text-link"
                  onClick={(e) => {
                    e.currentTarget.textContent = "Demo code: 123456";
                  }}
                >
                  Resend demo code
                </button>
              </div>
            ) : step === 3 ? (
              <>
                <label className="field full">
                  What are you currently studying?
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    {[
                      "School Education",
                      "Pre-University / Intermediate",
                      "Diploma / Vocational",
                      "Undergraduate",
                      "Postgraduate",
                      "Research & Advanced Studies",
                      "Other Learning",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label className="field full">
                  Qualification
                  <select>
                    {(category === "School Education"
                      ? Array.from({ length: 8 }, (_, i) => `Class ${i + 5}`)
                      : category === "Undergraduate"
                        ? [
                            "BA",
                            "BSc",
                            "BCom",
                            "BBA",
                            "BCA",
                            "BE",
                            "BTech",
                            "MBBS",
                            "BPharm",
                            "LLB",
                            "Other Bachelor’s Degree",
                          ]
                        : category === "Postgraduate"
                          ? ["MA", "MSc", "MBA", "MCA", "MTech", "Other Master’s Degree"]
                          : category === "Research & Advanced Studies"
                            ? ["PhD", "MPhil", "Postdoctoral Research", "Other Research Program"]
                            : category === "Other Learning"
                              ? [
                                  "Online Degree",
                                  "Professional Qualification",
                                  "Certification Program",
                                  "Independent Learning",
                                  "Other",
                                ]
                              : [
                                  "PUC",
                                  "Intermediate",
                                  "A-Levels",
                                  "Polytechnic Diploma",
                                  "Vocational Course",
                                  "Other",
                                ]
                    ).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : step === 4 ? (
              <>
                {field("Country", "text", "India")}
                <label className="field">
                  Institution type
                  <select>
                    {[
                      "University",
                      "School",
                      "College",
                      "Training Institute",
                      "Research Institute",
                      "Online Institution",
                      "Other",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
                <label className="field full">
                  {manual ? "Institution name" : "Search institutions"}
                  <input
                    required
                    list="institutions"
                    placeholder="Start typing your institution name…"
                  />
                  <datalist id="institutions">
                    <option>University of Delhi · Delhi, India</option>
                    <option>University of Oxford · Oxford, UK</option>
                    <option>National University of Singapore · Singapore</option>
                  </datalist>
                </label>
                <label className="checkbox-label full">
                  <input
                    type="checkbox"
                    checked={manual}
                    onChange={(e) => setManual(e.target.checked)}
                  />{" "}
                  My institution is not listed
                </label>
                {manual && (
                  <>
                    {field("State / Region")}
                    {field("City")}
                    {field("Website (optional)", "url")}
                    <p className="form-note full">
                      Your institution will be submitted for verification. It is not yet verified.
                    </p>
                  </>
                )}
              </>
            ) : step === 5 ? (
              <>
                {field("Qualification / Class / Degree")}
                {field(
                  category === "School Education"
                    ? "Field of interest (optional)"
                    : "Department / Field of study",
                )}
                {field("Academic year / Grade")}
                {category !== "School Education" && field("Semester")}
                {field("Start year", "number")}
                {field("Expected completion year", "number")}
                <label className="field full">
                  Education status
                  <select>
                    {[
                      "Currently Studying",
                      "Graduated",
                      "On a Break",
                      "Pursuing a Certification",
                      "Other",
                    ].map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </label>
              </>
            ) : (
              <div className="success-state">
                <div className="success-circle">
                  <Icon name="check" size={36} />
                </div>
                <h3>Welcome to SkillTrack.</h3>
                <p>You have the ambition. Let’s build the way forward.</p>
                <Progress value={75} />
                <small>Profile 75% complete</small>
              </div>
            )}
          </div>
          <div className="form-bottom">
            {step > 0 && (
              <Button secondary onClick={() => setStep(step - 1)}>
                Back
              </Button>
            )}
            <Button type="submit" disabled={submitting}>
              {submitting
                ? "Creating account…"
                : step === steps.length - 1
                  ? "Continue to dashboard"
                  : step === 1 || step === 2
                    ? "Verify & continue"
                    : "Continue"}
              <Icon name="arrow" size={17} />
            </Button>
          </div>
        </form>
      </main>
      <p className="onboard-bottom">Your Growth. Your Opportunities. Your Future.</p>
    </div>
  );
}

const defaultRoadmapSteps = [
  {
    name: "Foundation",
    description: "Computer science basics, problem solving, and a curious mind.",
    done: true,
  },
  {
    name: "Skill Development",
    description: "Build confidence with Python, React, and design fundamentals.",
    done: true,
  },
  {
    name: "Projects",
    description: "Put your skills into practice. Build a portfolio you’re proud of.",
    done: false,
  },
  {
    name: "Certifications",
    description: "Validate your knowledge with an industry-recognized certification.",
    done: false,
  },
  {
    name: "Internship",
    description: "Get hands-on experience with a team doing meaningful work.",
    done: false,
  },
  {
    name: "Career Readiness",
    description: "Polish your resume, prepare for interviews, and make your next move.",
    done: false,
  },
];

function formatDateLabel(dateStr?: string) {
  if (!dateStr) return "—";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getInitials(name?: string) {
  const parts = (name || "ST").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "ST";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default function App() {
  const [screen, setScreen] = useState("login");
  const [page, setPage] = useState("Dashboard");
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [data, setData] = useState<Record<string, RecordItem[]>>(emptyWorkspace);
  const [milestones, setMilestones] = useState<RecordItem[]>([]);
  const [roadmapSteps, setRoadmapSteps] = useState(defaultRoadmapSteps);
  const [profileDetails, setProfileDetails] = useState<Record<string, string>>({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [sortAsc, setSortAsc] = useState(false);
  const [view, setView] = useState("Grid");
  const [mobile, setMobile] = useState(false);
  const [toast, setToast] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncError, setSyncError] = useState("");
  const [lastSyncedAt, setLastSyncedAt] = useState("");
  const [modal, setModal] = useState<{ kind: string; module: string; item?: RecordItem } | null>(
    null,
  );
  const [saved, setSaved] = useState<number[]>([]);
  const [month, setMonth] = useState(new Date().getMonth());
  const [read, setRead] = useState<number[]>([]);
  const [deletedNotes, setDeletedNotes] = useState<number[]>([]);
  const auxReadyRef = useRef(false);

  const notify = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => setToast(""), 3500);
  }, []);

  const go = useCallback((p: string) => {
    setPage(p);
    setSearch("");
    setFilter("All");
    setSortAsc(false);
    setMobile(false);
    setView(p === "My Applications" ? "Board" : "Grid");
  }, []);

  const applySyncPayload = useCallback((payload: SyncPayload) => {
    setCurrentUser((prev) =>
      JSON.stringify(prev) === JSON.stringify(payload.user) ? prev : payload.user,
    );
    const auxState = payload.state || {};
    const nextInternships = payload.internships.map((x) => ({
      ...x,
      sourceModule: "Internships",
    }));
    const nextHackathons = payload.hackathons.map((x) => ({
      ...x,
      sourceModule: "Hackathons",
    }));

    setData((prev) => {
      const next: Record<string, RecordItem[]> = {
        Internships: nextInternships,
        Hackathons: nextHackathons,
        Skills: payload.skills,
        "Goals & Milestones": payload.goals,
        Calendar: payload.calendar,
      };
      return JSON.stringify(prev) === JSON.stringify(next) ? prev : next;
    });

    setMilestones((prev) =>
      JSON.stringify(prev) === JSON.stringify(payload.milestones) ? prev : payload.milestones,
    );
    if (Array.isArray(auxState.saved)) {
      const nextSaved = auxState.saved as number[];
      setSaved((prev) => (JSON.stringify(prev) === JSON.stringify(nextSaved) ? prev : nextSaved));
    }
    if (Array.isArray(auxState.read)) {
      const nextRead = auxState.read as number[];
      setRead((prev) => (JSON.stringify(prev) === JSON.stringify(nextRead) ? prev : nextRead));
    }
    if (Array.isArray(auxState.deletedNotes)) {
      const nextDeleted = auxState.deletedNotes as number[];
      setDeletedNotes((prev) =>
        JSON.stringify(prev) === JSON.stringify(nextDeleted) ? prev : nextDeleted,
      );
    }
    if (Array.isArray(auxState.roadmapSteps) && auxState.roadmapSteps.length > 0) {
      const nextSteps = auxState.roadmapSteps as typeof defaultRoadmapSteps;
      setRoadmapSteps((prev) =>
        JSON.stringify(prev) === JSON.stringify(nextSteps) ? prev : nextSteps,
      );
    }
    if (auxState.profileDetails && typeof auxState.profileDetails === "object") {
      const nextProfile = auxState.profileDetails as Record<string, string>;
      setProfileDetails((prev) =>
        JSON.stringify(prev) === JSON.stringify(nextProfile) ? prev : nextProfile,
      );
    }
    setLastSyncedAt(payload.syncedAt);
    setSyncError("");
    auxReadyRef.current = true;
  }, []);

  const refreshFromServer = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const payload = await api.syncWorkspace();
        applySyncPayload(payload);
      } catch (error) {
        const msg = error instanceof Error ? error.message : "Unable to sync with MySQL backend";
        setSyncError(msg);
        if (!silent) notify(msg);
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [applySyncPayload, notify],
  );

  useEffect(() => {
    let active = true;
    api
      .syncWorkspace()
      .then((payload) => {
        if (!active) return;
        applySyncPayload(payload);
        setScreen("app");
      })
      .catch(() => {
        // Not logged in yet; remain on login screen
      });
    return () => {
      active = false;
    };
  }, [applySyncPayload]);

  const enter = async (identifier: string, password: string) => {
    setLoading(true);
    try {
      await api.login(identifier, password);
      const payload = await api.syncWorkspace();
      applySyncPayload(payload);
      setScreen("app");
      go("Dashboard");
    } finally {
      setLoading(false);
    }
  };

  const demoEnter = async () => {
    setLoading(true);
    try {
      await api.demoLogin();
      const payload = await api.syncWorkspace();
      applySyncPayload(payload);
      setScreen("app");
      go("Dashboard");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (payload: { email: string; password: string; name?: string }) => {
    const user = await api.register(payload);
    setCurrentUser(user);
  };

  const finishOnboarding = async () => {
    setLoading(true);
    try {
      const payload = await api.syncWorkspace();
      applySyncPayload(payload);
      setScreen("app");
      go("Dashboard");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Unable to load workspace");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // ignore network error on logout
    }
    auxReadyRef.current = false;
    setCurrentUser(null);
    setData(emptyWorkspace);
    setMilestones([]);
    setModal(null);
    setScreen("login");
  };

  // Persist auxiliary workspace preferences (saved bookmarks, notification flags, roadmap, profile extras)
  useEffect(() => {
    if (screen !== "app" || !auxReadyRef.current) return;
    const timer = window.setTimeout(() => {
      api
        .saveState({
          saved,
          read,
          deletedNotes,
          roadmapSteps,
          profileDetails,
        })
        .catch(() => undefined);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [saved, read, deletedNotes, roadmapSteps, profileDetails, screen]);

  // Bidirectional MySQL Workbench -> Frontend polling + focus/visibility refresh
  useEffect(() => {
    if (screen !== "app") return;
    const syncIfIdle = () => {
      if (document.visibilityState === "visible" && !modal && !saving) {
        refreshFromServer(true);
      }
    };
    const intervalId = window.setInterval(syncIfIdle, 4000);
    window.addEventListener("focus", syncIfIdle);
    document.addEventListener("visibilitychange", syncIfIdle);
    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener("focus", syncIfIdle);
      document.removeEventListener("visibilitychange", syncIfIdle);
    };
  }, [screen, modal, saving, refreshFromServer]);

  const allOpp = [...data.Internships, ...data.Hackathons];
  const applications = allOpp;
  const module = page === "My Applications" ? "My Applications" : page;
  const records = page === "My Applications" ? applications : data[page] || [];
  const filteredRecords = records.filter(
    (r) =>
      `${r.name} ${r.organization} ${r.category}`.toLowerCase().includes(search.toLowerCase()) &&
      (filter === "All" || r.status === filter || r.category === filter || r.mode === filter),
  );
  const filtered = sortAsc
    ? [...filteredRecords].sort((a, b) => a.name.localeCompare(b.name))
    : filteredRecords;
  const add = (m: string) => setModal({ kind: "add", module: m });

  const resolveBackingModule = (mod: string, item?: RecordItem) => {
    if (mod !== "My Applications") return mod;
    if (item?.sourceModule === "Hackathons") return "Hackathons";
    if (item?.sourceModule === "Internships") return "Internships";
    if (item && data.Hackathons.some((h) => h.id === item.id)) return "Hackathons";
    return "Internships";
  };

  const persistSaveRecord = async (kind: string, mod: string, item: RecordItem) => {
    setSaving(true);
    try {
      const targetMod = resolveBackingModule(mod, item);
      let savedRecord: RecordItem = item;
      if (targetMod === "Skills") {
        if (kind === "edit") {
          const res = await api.updateSkill(item.id, item);
          savedRecord = res.skill;
        } else {
          const res = await api.addSkill(item);
          savedRecord = res.skill;
        }
      } else if (targetMod === "Internships") {
        if (kind === "edit") {
          const res = await api.updateInternship(item.id, item);
          savedRecord = { ...res.internship, sourceModule: "Internships" };
        } else {
          const res = await api.addInternship(item);
          savedRecord = { ...res.internship, sourceModule: "Internships" };
        }
      } else if (targetMod === "Hackathons") {
        if (kind === "edit") {
          const res = await api.updateHackathon(item.id, item);
          savedRecord = { ...res.hackathon, sourceModule: "Hackathons" };
        } else {
          const res = await api.addHackathon(item);
          savedRecord = { ...res.hackathon, sourceModule: "Hackathons" };
        }
      } else if (targetMod === "Goals & Milestones") {
        if (kind === "edit") {
          const res = await api.updateGoal(item.id, item);
          savedRecord = res.goal;
        } else {
          const res = await api.addGoal(item);
          savedRecord = res.goal;
        }
      } else if (targetMod === "Calendar") {
        if (kind === "edit") {
          const res = await api.updateCalendarEvent(item.id, item);
          savedRecord = res.event;
        } else {
          const res = await api.addCalendarEvent(item);
          savedRecord = res.event;
        }
      }

      setData((prev) => {
        const list = prev[targetMod] || [];
        return {
          ...prev,
          [targetMod]:
            kind === "edit"
              ? list.map((x) => (x.id === savedRecord.id ? savedRecord : x))
              : [savedRecord, ...list],
        };
      });
      setModal(null);
      notify(kind === "edit" ? "Changes saved to MySQL" : "New record saved to MySQL");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Failed to save record to MySQL");
    } finally {
      setSaving(false);
    }
  };

  const persistStatusChange = async (mod: string, item: RecordItem, status: string) => {
    const updated = { ...item, status };
    setSaving(true);
    try {
      const targetMod = resolveBackingModule(mod, item);
      let returned = updated;
      if (targetMod === "Skills") {
        returned = (await api.updateSkill(item.id, updated)).skill;
      } else if (targetMod === "Internships") {
        returned = {
          ...(await api.updateInternship(item.id, updated)).internship,
          sourceModule: "Internships",
        };
      } else if (targetMod === "Hackathons") {
        returned = {
          ...(await api.updateHackathon(item.id, updated)).hackathon,
          sourceModule: "Hackathons",
        };
      } else if (targetMod === "Goals & Milestones") {
        returned = (await api.updateGoal(item.id, updated)).goal;
      } else if (targetMod === "Calendar") {
        returned = (await api.updateCalendarEvent(item.id, updated)).event;
      }
      setData((prev) => ({
        ...prev,
        [targetMod]: (prev[targetMod] || []).map((x) => (x.id === returned.id ? returned : x)),
      }));
      notify("Status updated in MySQL");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Failed to update status");
    } finally {
      setSaving(false);
    }
  };

  const persistDeleteRecord = async (mod: string, item: RecordItem) => {
    setSaving(true);
    try {
      const targetMod = resolveBackingModule(mod, item);
      if (targetMod === "Skills") {
        await api.deleteSkill(item.id);
      } else if (targetMod === "Internships") {
        await api.deleteInternship(item.id);
      } else if (targetMod === "Hackathons") {
        await api.deleteHackathon(item.id);
      } else if (targetMod === "Goals & Milestones") {
        await api.deleteGoal(item.id);
        setMilestones((prev) => prev.filter((m) => m.goal_id !== item.id));
      } else if (targetMod === "Calendar") {
        await api.deleteCalendarEvent(item.id);
      }
      setData((prev) => ({
        ...prev,
        [targetMod]: (prev[targetMod] || []).filter((x) => x.id !== item.id),
      }));
      setModal(null);
      notify("Record deleted from MySQL");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Failed to delete record");
    } finally {
      setSaving(false);
    }
  };

  const toggleGoalMilestone = async (
    goal: RecordItem,
    milestoneTitle: string,
    nextProgress: number,
    nextStatus: string,
  ) => {
    setSaving(true);
    try {
      const res = await api.updateGoal(goal.id, {
        ...goal,
        progress: nextProgress,
        status: nextStatus,
      });
      const existingMilestone = milestones.find(
        (m) => m.goal_id === goal.id && m.name === milestoneTitle,
      );
      if (existingMilestone) {
        const mRes = await api.updateMilestone(existingMilestone.id, {
          ...existingMilestone,
          status: nextProgress >= 50 ? "Completed" : "Not Started",
          progress: nextProgress,
        });
        setMilestones((prev) =>
          prev.map((m) => (m.id === mRes.milestone.id ? mRes.milestone : m)),
        );
      } else {
        const mRes = await api.addMilestone({
          goal_id: goal.id,
          name: milestoneTitle,
          status: nextProgress >= 50 ? "Completed" : "Not Started",
          deadline: goal.deadline || undefined,
          progress: nextProgress,
        });
        setMilestones((prev) => [mRes.milestone, ...prev]);
      }
      setData((prev) => ({
        ...prev,
        "Goals & Milestones": (prev["Goals & Milestones"] || []).map((x) =>
          x.id === res.goal.id ? res.goal : x,
        ),
      }));
      notify("Goal & milestone saved to MySQL");
    } catch (error) {
      notify(error instanceof Error ? error.message : "Failed to update milestone");
    } finally {
      setSaving(false);
    }
  };
  function Opportunity({ item, hack = false }: { item: RecordItem; hack?: boolean }) {
    return (
      <article className="opportunity-card">
        <div className="opp-top">
          <div className={`company-logo company-${item.organization.toLowerCase().split(" ")[0]}`}>
            {item.organization === "Notion"
              ? "N"
              : item.organization === "Stripe"
                ? "S"
                : item.organization === "Microsoft"
                  ? "M"
                  : "G"}
          </div>
          <Badge color="green">{item.progress}% match</Badge>
          <button
            className={`icon-button save ${saved.includes(item.id) ? "is-saved" : ""}`}
            aria-label="Save opportunity"
            onClick={() => {
              setSaved((s) =>
                s.includes(item.id) ? s.filter((x) => x !== item.id) : [...s, item.id],
              );
              notify(
                saved.includes(item.id) ? "Opportunity removed from saved" : "Opportunity saved",
              );
            }}
          >
            <Icon name="bookmark" size={18} />
          </button>
        </div>
        <p className="company-name">{item.organization}</p>
        <h3>{item.name}</h3>
        <p className="opp-location">
          <Icon name={hack ? "globe" : "pin"} size={14} />
          {item.location} <span>·</span> {item.mode}
        </p>
        <div className="tags">
          {item.skills.split(",").map((s) => (
            <span key={s}>{s.trim()}</span>
          ))}
        </div>
        <div className="opp-bottom">
          <span>
            <Icon name="calendar" size={14} />
            {item.deadline
              ? new Date(`${item.deadline}T00:00:00`).toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                })
              : "No deadline"}
          </span>
          <button
            className="text-link"
            onClick={() =>
              setModal({ kind: "detail", module: hack ? "Hackathons" : "Internships", item })
            }
          >
            {hack ? "View hackathon" : "View opportunity"}
            <Icon name="arrow" size={15} />
          </button>
        </div>
      </article>
    );
  }
  function Section({
    title,
    subtitle,
    children,
    link,
    to,
  }: {
    title: string;
    subtitle?: string;
    children: ReactNode;
    link?: string;
    to?: string;
  }) {
    return (
      <section className="dashboard-section">
        <div className="section-heading">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {link && (
            <button className="text-link" onClick={() => go(to || title)}>
              {link}
              <Icon name="arrow" size={17} />
            </button>
          )}
        </div>
        {children}
      </section>
    );
  }
  function Table({ items, m }: { items: RecordItem[]; m: string }) {
    return (
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>
                <input type="checkbox" aria-label="Select all records" />
              </th>
              <th>
                {m === "Skills" ? "Skill name" : m === "Goals & Milestones" ? "Goal" : "Name"}{" "}
                <span>↓</span>
              </th>
              <th>
                {m === "Skills"
                  ? "Category"
                  : m === "Goals & Milestones"
                    ? "Category"
                    : "Organization"}
              </th>
              <th>{m === "Skills" ? "Proficiency" : "Status"}</th>
              <th>
                {m === "Skills" ? "Progress" : m === "Goals & Milestones" ? "Progress" : "Deadline"}
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {items.map((r) => (
              <tr key={r.id}>
                <td>
                  <input type="checkbox" aria-label={`Select ${r.name}`} />
                </td>
                <td>
                  <button
                    className="table-name"
                    onClick={() => setModal({ kind: "detail", module: m, item: r })}
                  >
                    {r.name}
                  </button>
                  <small>
                    {m === "Skills"
                      ? r.created_at
                        ? `Added ${formatDateLabel(r.created_at.slice(0, 10))}`
                        : "Synced with MySQL"
                      : `${r.category || m} · ${r.mode || "Personal"}`}
                  </small>
                </td>
                <td>
                  {m === "Skills" || m === "Goals & Milestones" ? r.category : r.organization}
                  <small>{r.location}</small>
                </td>
                <td>
                  <select
                    className="status-select"
                    aria-label={`Status for ${r.name}`}
                    value={r.status}
                    disabled={saving}
                    onChange={(e) => persistStatusChange(m, r, e.target.value)}
                  >
                    {Array.from(
                      new Set([
                        r.status,
                        ...(m === "Skills"
                          ? ["Beginner", "Intermediate", "Advanced", "Expert"]
                          : m === "Goals & Milestones"
                            ? ["Not Started", "In Progress", "Completed", "On Hold"]
                            : [
                                "Saved",
                                "Applied",
                                "Under Review",
                                "Shortlisted",
                                "Interview",
                                "Selected",
                                "Rejected",
                                "Withdrawn",
                              ]),
                      ]),
                    ).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </select>
                </td>
                <td>
                  {m === "Skills" || m === "Goals & Milestones" ? (
                    <div className="table-progress">
                      <Progress value={r.progress} />
                      <small>{r.progress}%</small>
                    </div>
                  ) : (
                    formatDateLabel(r.deadline)
                  )}
                </td>
                <td>
                  <div className="row-actions">
                    <button
                      aria-label="View details"
                      onClick={() => setModal({ kind: "detail", module: m, item: r })}
                    >
                      <Icon name="eye" size={16} />
                    </button>
                    <button
                      aria-label="Edit record"
                      onClick={() => setModal({ kind: "edit", module: m, item: r })}
                    >
                      <Icon name="edit" size={16} />
                    </button>
                    <button
                      aria-label="Delete record"
                      onClick={() => setModal({ kind: "delete", module: m, item: r })}
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && (
          <div className="empty">
            <Icon name="search" size={30} />
            <h3>No records found</h3>
            <p>Try another search or add your first record.</p>
            <Button onClick={() => add(m)}>Add new record</Button>
          </div>
        )}
        <div className="table-footer">
          <span>
            Showing {items.length ? "1" : ""}
            {items.length ? `–${items.length}` : "0"} of {items.length} records
          </span>
          <div>
            <button className="pagination" disabled>
              Previous
            </button>
            <button className="pagination current">1</button>
            <button className="pagination" disabled>
              Next
            </button>
          </div>
        </div>
      </div>
    );
  }
  const isManage = [
    "Internships",
    "Hackathons",
    "My Applications",
    "Skills",
    "Goals & Milestones",
  ].includes(page);
  return (
    <>
      {screen === "login" ? (
        <Login
          enter={enter}
          demoEnter={demoEnter}
          register={() => setScreen("register")}
          forgot={() => setScreen("forgot")}
          home={() => setScreen("landing")}
        />
      ) : screen === "register" || screen === "forgot" ? (
        <Registration
          reset={screen === "forgot"}
          onRegister={handleRegister}
          done={finishOnboarding}
          back={() => setScreen("login")}
        />
      ) : screen === "landing" ? (
        <div className="landing">
          <header>
            <Logo />
            <nav>
              <a href="#features">Features</a>
              <button onClick={() => demoEnter()}>Opportunities</button>
              <button onClick={() => setScreen("login")}>Log in</button>
              <Button onClick={() => setScreen("register")}>
                Get started
                <Icon name="arrow" size={17} />
              </Button>
            </nav>
          </header>
          <main>
            <Badge>YOUR AMBITION, ORGANIZED.</Badge>
            <h1>
              Your Growth.
              <br />
              Your Opportunities.
              <br />
              <span>Your Future.</span>
            </h1>
            <p>
              Discover opportunities, develop your skills, track your goals
              <br /> and build your future — all in one place.
            </p>
            <Button onClick={() => setScreen("register")}>
              Get started for free
              <Icon name="arrow" />
            </Button>
            <Button secondary onClick={() => demoEnter()}>
              Explore the demo
            </Button>
            <section id="features" className="landing-features">
              {nav.slice(1, 10).map(([t, i]) => (
                <article key={t}>
                  <Icon name={i} />
                  <h3>{t}</h3>
                  <p>A little more clarity. A lot more possibility.</p>
                </article>
              ))}
            </section>
          </main>
        </div>
      ) : (
        <div className={`app-shell ${mobile ? "menu-open" : ""}`}>
          <aside className="sidebar">
            <Logo />
            <button className="workspace-switch">
              <span className="workspace-icon">A</span>
              <span>
                Personal workspace<small>Student account</small>
              </span>
              <span>⌄</span>
            </button>
            <div className="nav-label">WORKSPACE</div>
            <nav>
              {nav.map(([t, i]) => (
                <button key={t} className={page === t ? "active" : ""} onClick={() => go(t)}>
                  <Icon name={i} size={19} />
                  <span>{t}</span>
                  {t === "Notifications" && <span className="nav-count">3</span>}
                  {t === "Recommendations" && <span className="new-dot" />}
                </button>
              ))}
            </nav>
            <div className="sidebar-bottom">
              <div className="growth-card">
                <span className="growth-icon">
                  <Icon name="bolt" size={18} />
                </span>
                <h4>A little progress, every day.</h4>
                <p>Your future self will thank you.</p>
                <button onClick={() => go("Goals & Milestones")}>
                  Set your next goal <Icon name="arrow" size={15} />
                </button>
              </div>
              {[
                ["Profile", "user"],
                ["Settings", "settings"],
              ].map(([t, i]) => (
                <button
                  className={`bottom-nav ${page === t ? "active" : ""}`}
                  key={t}
                  onClick={() => go(t)}
                >
                  <Icon name={i} size={19} />
                  {t}
                </button>
              ))}
              <div className="sidebar-user">
                <span className="avatar">{getInitials(currentUser?.name)}</span>
                <div>
                  <b>{currentUser?.name || "Student"}</b>
                  <small>{currentUser?.email || ""}</small>
                </div>
                <button aria-label="Log out" onClick={logout}>
                  <Icon name="logout" size={17} />
                </button>
              </div>
            </div>
          </aside>
          <div className="app-main">
            <header className="topbar">
              <button
                className="mobile-menu icon-button"
                aria-label="Toggle navigation"
                onClick={() => setMobile(!mobile)}
              >
                <Icon name="menu" />
              </button>
              <div className="breadcrumb">
                Workspace <span>/</span>
                <b>{page}</b>
              </div>
              <div className="topbar-right">
                <div className="global-search">
                  <Icon name="search" size={17} />
                  <input
                    placeholder="Search anything…"
                    value={search}
                    onChange={(e) => {
                      setSearch(e.target.value);
                      if (page === "Dashboard") setPage("Opportunities");
                    }}
                  />
                  <kbd>⌘ K</kbd>
                </div>
                <button
                  className="notification-button"
                  aria-label="Notifications"
                  onClick={() => go("Notifications")}
                >
                  <Icon name="bell" />
                  <i />
                </button>
                <button className="avatar" onClick={() => go("Profile")}>
                  {getInitials(currentUser?.name)}
                </button>
              </div>
            </header>
            <main className="workspace-main">
              <div className="page-heading">
                <div>
                  <div className="eyebrow">
                    {page === "Dashboard" ? "MAKE ROOM FOR WHAT’S NEXT" : "YOUR GROWTH, ORGANIZED"}
                  </div>
                  <h1>
                    {page === "Dashboard"
                      ? `Good morning, ${(currentUser?.name || "Student").split(" ")[0]}`
                      : page === "Internships"
                        ? "My Internships"
                        : page === "Hackathons"
                          ? "My Hackathons"
                          : page}
                    <span className="heading-dot">.</span>
                  </h1>
                  <p>
                    {page === "Dashboard"
                      ? "A new day. A little more progress. A world of possibilities."
                      : page === "Internships"
                        ? "Real-world experience. Real steps toward your future."
                        : page === "Hackathons"
                          ? "Build, collaborate, and turn your ideas into reality."
                          : `A clear view of your ${page.toLowerCase()}. A little closer to your future.`}
                  </p>
                </div>
                {isManage ? (
                  <Button onClick={() => add(module)}>
                    <Icon name="plus" size={17} />
                    Add{" "}
                    {page === "My Applications"
                      ? "application"
                      : page === "Goals & Milestones"
                        ? "goal"
                        : page === "Skills"
                          ? "skill"
                          : page === "Internships"
                            ? "internship"
                            : "hackathon"}
                  </Button>
                ) : page === "Dashboard" ? (
                  <span className="date-label">
                    <Icon name="calendar" size={16} />
                    {new Date().toLocaleDateString("en-US", {
                      weekday: "long",
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                ) : null}
              </div>
              {page === "Dashboard" && (
                <>
                  <div className="welcome-banner">
                    <div>
                      <Badge>YOUR NEXT CHAPTER</Badge>
                      <h2>Your growth journey continues.</h2>
                      <p>You’ve got the ambition. Let’s turn it into your next opportunity.</p>
                      <button onClick={() => go("Profile")}>
                        Complete your profile <Icon name="arrow" size={16} />
                      </button>
                    </div>
                    <div className="completion-ring">
                      <svg viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="42" />
                        <circle cx="50" cy="50" r="42" strokeDasharray="198 264" />
                      </svg>
                      <div>
                        <b>
                          75<span>%</span>
                        </b>
                        <small>Profile complete</small>
                      </div>
                    </div>
                  </div>
                  <div className="stat-grid">
                    {[
                      [
                        "Opportunities",
                        data.Internships.length + data.Hackathons.length,
                        "bookmark",
                        `${saved.length} saved`,
                      ],
                      [
                        "Active Applications",
                        applications.length,
                        "briefcase",
                        `${applications.filter((x) => x.status === "Under Review").length} under review`,
                      ],
                      ["Skills Tracked", data.Skills.length, "chart", "Synced with MySQL"],
                      [
                        "Goals Completed",
                        data["Goals & Milestones"].filter((x) => x.status === "Completed").length,
                        "target",
                        `${data["Goals & Milestones"].length} total goals`,
                      ],
                    ].map(([t, n, i, s], index) => (
                      <button
                        className="stat-card"
                        key={t}
                        onClick={() =>
                          go(
                            ["Opportunities", "My Applications", "Skills", "Goals & Milestones"][
                              index
                            ],
                          )
                        }
                      >
                        <span className={`stat-icon stat-${index}`}>
                          <Icon name={String(i)} />
                        </span>
                        <span className="stat-name">{t}</span>
                        <b>{String(n).padStart(2, "0")}</b>
                        <small>
                          {s}
                          <span>↗</span>
                        </small>
                      </button>
                    ))}
                  </div>
                  <Section
                    title="Explore Internships"
                    subtitle="Find opportunities to gain real-world experience."
                    link="View all internships"
                    to="Internships"
                  >
                    <div className="filter-chips">
                      {["All", "Remote", "Paid", "Technology", "Design", "Research"].map((x) => (
                        <button
                          className={filter === x ? "selected" : ""}
                          key={x}
                          onClick={() => setFilter(x)}
                        >
                          {x}
                        </button>
                      ))}
                    </div>
                    <div className="opportunity-grid">
                      {data.Internships.filter(
                        (x) =>
                          filter === "All" ||
                          x.mode === filter ||
                          x.category === filter ||
                          filter === "Paid",
                      )
                        .slice(0, 3)
                        .map((r) => (
                          <Opportunity key={r.id} item={r} />
                        ))}
                    </div>
                  </Section>
                  <Section
                    title="Upcoming Hackathons"
                    subtitle="Build, collaborate and turn your ideas into reality."
                    link="View all hackathons"
                    to="Hackathons"
                  >
                    <div className="opportunity-grid">
                      {data.Hackathons.slice(0, 3).map((r) => (
                        <Opportunity key={r.id} item={r} hack />
                      ))}
                    </div>
                  </Section>
                  <div className="two-col">
                    <Section title="Application overview" link="View tracker" to="My Applications">
                      <div className="panel chart-panel">
                        <div className="donut">
                          <strong>
                            {applications.length}
                            <small>applications</small>
                          </strong>
                        </div>
                        <div className="chart-legend">
                          {[
                            "Saved",
                            "Applied",
                            "Under Review",
                            "Shortlisted",
                            "Interview",
                            "Selected",
                            "Rejected",
                          ].map((s, i) => (
                            <div key={s}>
                              <i
                                style={{
                                  background: [
                                    "#8c80df",
                                    "#5043a4",
                                    "#b8a9ed",
                                    "#8baec4",
                                    "#dda36c",
                                    "#71a991",
                                    "#dd9098",
                                  ][i],
                                }}
                              />
                              {s}
                              <b>{applications.filter((x) => x.status === s).length}</b>
                            </div>
                          ))}
                        </div>
                      </div>
                    </Section>
                    <Section title="Skills in progress" link="View skills" to="Skills">
                      <div className="panel skills-panel">
                        {data.Skills.map((s) => (
                          <div key={s.id}>
                            <div>
                              <b>{s.name}</b>
                              <span>{s.progress}%</span>
                            </div>
                            <Progress value={s.progress} />
                          </div>
                        ))}
                      </div>
                    </Section>
                  </div>
                  <div className="two-col">
                    <Section title="Coming up next" link="View calendar" to="Calendar">
                      <div className="panel">
                        {data.Calendar.map((r) => (
                          <button
                            className="event-row"
                            key={r.id}
                            onClick={() =>
                              setModal({ kind: "detail", module: "Calendar", item: r })
                            }
                          >
                            <span className="event-date">
                              <small>
                                {r.deadline
                                  ? new Date(`${r.deadline}T00:00:00`).toLocaleDateString("en-US", {
                                      month: "short",
                                    })
                                  : "—"}
                              </small>
                              {r.deadline ? new Date(`${r.deadline}T00:00:00`).getDate() : "—"}
                            </span>
                            <div>
                              <b>{r.name}</b>
                              <small>
                                {r.location || r.category} · {r.mode || "All day"}
                              </small>
                            </div>
                            <Icon name="chevron" size={16} />
                          </button>
                        ))}
                        {data.Calendar.length === 0 && (
                          <p className="muted small">No upcoming events in MySQL calendar_events.</p>
                        )}
                      </div>
                    </Section>
                    <Section title="Goals that move you" link="View goals" to="Goals & Milestones">
                      <div className="panel goals-panel">
                        {data["Goals & Milestones"].map((r) => (
                          <div key={r.id}>
                            <div>
                              <b>{r.name}</b>
                              <span>{r.progress}%</span>
                            </div>
                            <Progress value={r.progress} />
                          </div>
                        ))}
                        {data["Goals & Milestones"].length === 0 && (
                          <p className="muted small">No career goals added yet.</p>
                        )}
                      </div>
                    </Section>
                  </div>
                  <Section title="Recent activity">
                    <div className="panel recent-activity">
                      {[
                        ...data.Skills.slice(0, 2).map((s) => ({
                          key: `skill-${s.id}`,
                          icon: "check",
                          label: (
                            <>
                              Tracked skill <b>{s.name}</b> ({s.progress}%)
                              <small>{s.created_at ? formatDateLabel(s.created_at.slice(0, 10)) : "MySQL"}</small>
                            </>
                          ),
                        })),
                        ...data.Internships.slice(0, 2).map((i) => ({
                          key: `intern-${i.id}`,
                          icon: "briefcase",
                          label: (
                            <>
                              Internship <b>{i.name}</b>
                              {i.organization ? ` at ${i.organization}` : ""}
                              <small>{i.status}</small>
                            </>
                          ),
                        })),
                      ]
                        .slice(0, 4)
                        .map((item) => (
                          <div key={item.key} style={{ display: "contents" }}>
                            <Icon name={item.icon} />
                            <p>{item.label}</p>
                          </div>
                        ))}
                      {data.Skills.length === 0 && data.Internships.length === 0 && (
                        <p className="muted small">
                          Add skills, internships, hackathons, or goals to see live MySQL activity here.
                        </p>
                      )}
                    </div>
                  </Section>
                </>
              )}
              {isManage && (
                <>
                  <div className="module-summary">
                    <span>
                      <Icon name={nav.find((x) => x[0] === page)?.[1] || "book"} />
                      <b>{records.length}</b> total records
                    </span>
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => refreshFromServer(false)}
                      disabled={loading}
                    >
                      <i className="green-dot" />
                      {loading
                        ? "Syncing with MySQL…"
                        : syncError
                          ? syncError
                          : lastSyncedAt
                            ? `Live MySQL sync · ${new Date(lastSyncedAt).toLocaleTimeString()}`
                            : "Connected to MySQL"}
                    </button>
                  </div>
                  {page === "Skills" && (
                    <div className="skill-overview">
                      {data.Skills.map((s) => (
                        <div className="panel" key={s.id}>
                          <span className="stat-icon">
                            <Icon name="chart" />
                          </span>
                          <h3>{s.name}</h3>
                          <p>
                            {s.status} · {s.category}
                          </p>
                          <Progress value={s.progress} />
                        </div>
                      ))}
                    </div>
                  )}
                  <div className="management-panel">
                    <div className="table-toolbar">
                      <div className="search-field">
                        <Icon name="search" size={17} />
                        <input
                          placeholder={`Search ${page.toLowerCase()}…`}
                          value={search}
                          onChange={(e) => setSearch(e.target.value)}
                        />
                      </div>
                      <select
                        aria-label="Filter records"
                        value={filter}
                        onChange={(e) => setFilter(e.target.value)}
                      >
                        <option value="All">All statuses</option>
                        {Array.from(new Set(records.map((x) => x.status))).map((s) => (
                          <option key={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        className={`toolbar-button ${sortAsc ? "chosen" : ""}`}
                        onClick={() => setSortAsc((s) => !s)}
                      >
                        <Icon name="filter" size={16} />
                        Sort A–Z
                      </button>
                      {page === "My Applications" && (
                        <button
                          className="toolbar-button"
                          onClick={() => setView(view === "Board" ? "Table" : "Board")}
                        >
                          <Icon name="grid" size={16} />
                          {view === "Board" ? "Table view" : "Board view"}
                        </button>
                      )}
                    </div>
                    {page === "My Applications" && view === "Board" ? (
                      <div className="kanban">
                        {[
                          "Saved",
                          "Applied",
                          "Under Review",
                          "Shortlisted",
                          "Interview",
                          "Selected",
                          "Rejected",
                          "Withdrawn",
                        ].map((s) => (
                          <div key={s}>
                            <h3>
                              {s} <Badge>{filtered.filter((x) => x.status === s).length}</Badge>
                            </h3>
                            {filtered
                              .filter((x) => x.status === s)
                              .map((r) => (
                                <button
                                  key={r.id}
                                  className="kanban-card"
                                  onClick={() => setModal({ kind: "edit", module, item: r })}
                                >
                                  <Badge>{r.category}</Badge>
                                  <h4>{r.name}</h4>
                                  <p>{r.organization}</p>
                                  <small>Deadline · {r.deadline}</small>
                                </button>
                              ))}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <Table items={filtered} m={module} />
                    )}
                  </div>
                  {page === "Goals & Milestones" && (
                    <div className="goals-cards">
                      {records.map((r) => (
                        <article className="panel" key={r.id}>
                          <Badge>{r.category}</Badge>
                          <h3>{r.name}</h3>
                          <Progress value={r.progress} />
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              disabled={saving}
                              checked={r.progress >= 50}
                              onChange={(e) =>
                                toggleGoalMilestone(
                                  r,
                                  "Complete the first milestone",
                                  e.target.checked ? 50 : 0,
                                  e.target.checked ? "In Progress" : "Not Started",
                                )
                              }
                            />
                            Complete the first milestone
                          </label>
                          <label className="checkbox-label">
                            <input
                              type="checkbox"
                              disabled={saving}
                              checked={r.progress === 100}
                              onChange={(e) =>
                                toggleGoalMilestone(
                                  r,
                                  "Reach the finish line",
                                  e.target.checked ? 100 : 50,
                                  e.target.checked ? "Completed" : "In Progress",
                                )
                              }
                            />
                            Reach the finish line
                          </label>
                        </article>
                      ))}
                    </div>
                  )}
                </>
              )}
              {(page === "Opportunities" || page === "Recommendations") && (
                <>
                  <div className="discovery-tabs">
                    {[
                      "All",
                      "Internships",
                      "Hackathons",
                      "Jobs",
                      "Workshops",
                      "Certifications",
                      "Scholarships",
                      "Competitions",
                      "Research",
                      "Volunteering",
                    ].map((t) => (
                      <button
                        className={filter === t ? "active" : ""}
                        key={t}
                        onClick={() => setFilter(t)}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                  {page === "Recommendations" && (
                    <div className="recommendation-banner">
                      <Icon name="star" />
                      <div>
                        <b>Matched to your skills. Aligned with your ambitions.</b>
                        <p>
                          Rule-based matches using your Python, React, and design skills, education
                          and career interests.
                        </p>
                      </div>
                      <Badge>NO AI CHATBOT</Badge>
                    </div>
                  )}
                  <div className="table-toolbar">
                    <div className="search-field">
                      <Icon name="search" size={17} />
                      <input
                        placeholder="Search your next opportunity…"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                    </div>
                    <button
                      className="toolbar-button"
                      onClick={() => setView(view === "Grid" ? "List" : "Grid")}
                    >
                      <Icon name="grid" size={16} />
                      {view === "Grid" ? "List view" : "Grid view"}
                    </button>
                  </div>
                  {["All", "Internships", "Hackathons"].includes(filter) ? (
                    <div
                      className={
                        view === "List" ? "opportunity-list" : "opportunity-grid discovery-grid"
                      }
                    >
                      {allOpp
                        .filter(
                          (x) =>
                            (filter === "All" ||
                              (filter === "Internships"
                                ? x.sourceModule !== "Hackathons"
                                : x.sourceModule === "Hackathons")) &&
                            `${x.name} ${x.organization}`
                              .toLowerCase()
                              .includes(search.toLowerCase()),
                        )
                        .map((r) => (
                          <div key={`${r.sourceModule || "opp"}-${r.id}`}>
                            <Opportunity item={r} hack={r.sourceModule === "Hackathons"} />
                            {page === "Recommendations" && (
                              <div className="match-reason">
                                <Icon name="check" size={16} />
                                <span>
                                  Recommended for your {(r.skills || "core").split(",")[0]} skills
                                  and {(r.category || "career").toLowerCase()} interests.{" "}
                                  <b>Build next: {(r.skills || "Portfolio").split(",").at(-1)}</b>
                                </span>
                              </div>
                            )}
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="panel empty">
                      <Icon name="search" size={34} />
                      <h3>More possibilities on the way</h3>
                      <p>
                        No {filter.toLowerCase()} match your profile yet. Explore internships and
                        hackathons.
                      </p>
                      <Button secondary onClick={() => setFilter("All")}>
                        Explore all opportunities
                      </Button>
                    </div>
                  )}
                </>
              )}
              {page === "Career Roadmap" && (
                <Roadmap
                  steps={roadmapSteps}
                  setSteps={setRoadmapSteps}
                  notify={notify}
                />
              )}
              {page === "Calendar" && (
                <>
                  <div className="calendar-toolbar">
                    <div>
                      <button className="toolbar-button" onClick={() => setMonth(month - 1)}>
                        ←
                      </button>
                      <h2>
                        {new Date(2026, month, 1).toLocaleDateString("en-US", {
                          month: "long",
                          year: "numeric",
                        })}
                      </h2>
                      <button className="toolbar-button" onClick={() => setMonth(month + 1)}>
                        →
                      </button>
                    </div>
                    <div>
                      {["Monthly", "Weekly", "Daily", "Agenda"].map((v) => (
                        <button
                          className={`toolbar-button ${view === v || (view === "Grid" && v === "Monthly") ? "chosen" : ""}`}
                          key={v}
                          onClick={() => setView(v)}
                        >
                          {v}
                        </button>
                      ))}
                      <Button onClick={() => add("Calendar")}>
                        <Icon name="plus" size={16} />
                        Add event
                      </Button>
                    </div>
                  </div>
                  {view === "Agenda" ? (
                    <Table items={data.Calendar} m="Calendar" />
                  ) : (
                    <div className={`calendar-grid ${view === "Daily" ? "day-view" : ""}`}>
                      {(view === "Daily"
                        ? ["Today"]
                        : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                      ).map((d) => (
                        <div className="calendar-day-name" key={d}>
                          {d}
                        </div>
                      ))}
                      {Array.from(
                        { length: view === "Daily" ? 1 : view === "Weekly" ? 7 : 35 },
                        (_, i) => {
                          const targetDate = new Date(2026, month, 1);
                          const targetYear = targetDate.getFullYear();
                          const targetMonth = targetDate.getMonth();
                          const day = i - targetDate.getDay() + 2;
                          return (
                            <div className="calendar-cell" key={i}>
                              <span className={day === new Date().getDate() ? "today" : ""}>
                                {day > 0 && day <= new Date(2026, month + 1, 0).getDate()
                                  ? day
                                  : ""}
                              </span>
                              {data.Calendar.filter((r) => {
                                if (!r.deadline) return false;
                                const d = new Date(`${r.deadline}T00:00:00`);
                                return (
                                  d.getFullYear() === targetYear &&
                                  d.getMonth() === targetMonth &&
                                  d.getDate() === day
                                );
                              }).map((r) => (
                                <button
                                  key={r.id}
                                  onClick={() =>
                                    setModal({ kind: "detail", module: "Calendar", item: r })
                                  }
                                >
                                  {r.mode || "All day"} · {r.name}
                                </button>
                              ))}
                            </div>
                          );
                        },
                      )}
                    </div>
                  )}
                </>
              )}
              {page === "Notifications" && (
                <>
                  <div className="section-heading">
                    <div className="filter-chips">
                      {["All", "Unread"].map((t) => (
                        <button
                          className={filter === t ? "selected" : ""}
                          key={t}
                          onClick={() => setFilter(t)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                    <button
                      className="text-link"
                      onClick={() => {
                        setRead([0, 1, 2, 3, 4]);
                        notify("All notifications marked as read");
                      }}
                    >
                      Mark all as read <Icon name="check" size={17} />
                    </button>
                  </div>
                  <div className="panel notification-list">
                    {[
                      [
                        "Your next opportunity is waiting",
                        "3 new internships match your Python and React skills.",
                        "briefcase",
                      ],
                      [
                        "A little reminder, a big opportunity",
                        "Product Design Intern at Notion closes in 3 days.",
                        "calendar",
                      ],
                      ["One step closer!", "Your Python learning milestone is complete.", "target"],
                      [
                        "Ready to build something?",
                        "AI for Good Hackathon registration is open.",
                        "bolt",
                      ],
                      [
                        "Keep the momentum going",
                        "Make some time for your portfolio this week.",
                        "book",
                      ],
                    ].map(
                      ([t, d, i], n) =>
                        !deletedNotes.includes(n) &&
                        (filter !== "Unread" || !read.includes(n)) && (
                          <div
                            className={`notification-row ${read.includes(n) ? "read" : ""}`}
                            key={t}
                          >
                            <span className="stat-icon">
                              <Icon name={i} />
                            </span>
                            <button
                              className="notification-copy"
                              onClick={() => {
                                setRead([...read, n]);
                                go(
                                  n === 3
                                    ? "Hackathons"
                                    : n === 2
                                      ? "Goals & Milestones"
                                      : "Opportunities",
                                );
                              }}
                            >
                              <h3>
                                {t}
                                {!read.includes(n) && <i className="new-dot" />}
                              </h3>
                              <p>{d}</p>
                              <small>{n + 1} hours ago</small>
                            </button>
                            <button
                              className="icon-button"
                              aria-label="Mark as read"
                              onClick={() => setRead([...read, n])}
                            >
                              <Icon name="check" size={17} />
                            </button>
                            <button
                              className="icon-button"
                              aria-label="Delete notification"
                              onClick={() => setDeletedNotes([...deletedNotes, n])}
                            >
                              <Icon name="trash" size={17} />
                            </button>
                          </div>
                        ),
                    )}
                  </div>
                </>
              )}
              {page === "Profile" && (
                <Profile
                  user={currentUser}
                  skills={data.Skills}
                  profileDetails={profileDetails}
                  onSaveProfile={async (name, details) => {
                    try {
                      const updated = await api.updateProfile(name);
                      setCurrentUser(updated);
                      setProfileDetails(details);
                      notify("Profile saved to MySQL");
                    } catch (error) {
                      notify(error instanceof Error ? error.message : "Failed to save profile");
                    }
                  }}
                />
              )}
              {page === "Settings" && (
                <Settings
                  user={currentUser}
                  notify={notify}
                  onUpdateName={async (name) => {
                    const updated = await api.updateProfile(name);
                    setCurrentUser(updated);
                    notify("Account name saved to MySQL");
                  }}
                  logout={logout}
                />
              )}
              <footer className="workspace-footer">
                <span>Made for your next chapter.</span>
                <span>
                  SkillTrack · Connected to MySQL ·{" "}
                  {syncError
                    ? `Sync warning: ${syncError}`
                    : lastSyncedAt
                      ? `Last synced ${new Date(lastSyncedAt).toLocaleTimeString()}`
                      : "Live sync active"}
                </span>
              </footer>
            </main>
          </div>
        </div>
      )}
      {toast && (
        <div className="toast" role="status">
          <span>
            <Icon name="check" size={17} />
          </span>
          {toast}
          <button aria-label="Dismiss notification" onClick={() => setToast("")}>
            <Icon name="close" size={16} />
          </button>
        </div>
      )}
      {modal && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div
            className={`modal ${modal.kind === "delete" ? "delete-modal" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label={`${modal.kind} ${modal.module}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-header">
              <div>
                <div className="eyebrow">YOUR WORKSPACE</div>
                <h2>
                  {modal.kind === "delete"
                    ? "A moment to confirm."
                    : modal.kind === "detail"
                      ? modal.item?.name
                      : `${modal.kind === "edit" ? "Edit" : "Add"} ${modal.module === "Goals & Milestones" ? "goal" : modal.module === "My Applications" ? "application" : modal.module === "Skills" ? "skill" : modal.module === "Calendar" ? "event" : modal.module === "Hackathons" ? "hackathon" : "internship"}`}
                </h2>
              </div>
              <button
                className="icon-button"
                aria-label="Close dialog"
                onClick={() => setModal(null)}
              >
                <Icon name="close" />
              </button>
            </div>
            {modal.kind === "delete" ? (
              <>
                <p className="delete-copy">
                  Are you sure you want to delete this{" "}
                  {modal.module === "Internships"
                    ? "internship"
                    : modal.module === "Hackathons"
                      ? "hackathon"
                      : "record"}
                  ?<br />
                  <b>{modal.item?.name}</b>
                  <br />
                  This action cannot be undone.
                </p>
                <div className="modal-footer">
                  <Button secondary onClick={() => setModal(null)}>
                    Cancel
                  </Button>
                  <button
                    className="btn danger"
                    disabled={saving}
                    onClick={() => modal.item && persistDeleteRecord(modal.module, modal.item)}
                  >
                    {saving ? "Deleting…" : "Delete record"}
                  </button>
                </div>
              </>
            ) : modal.kind === "detail" ? (
              <>
                <div className="detail-body">
                  <Badge>{modal.item?.category}</Badge>
                  <h3>{modal.item?.organization}</h3>
                  <p className="muted">
                    Take your next step with {modal.item?.organization}. Grow your skills through
                    meaningful, hands-on experience in a collaborative environment.
                  </p>
                  <div className="detail-facts">
                    <div>
                      <small>Location / mode</small>
                      <b>
                        {modal.item?.location || "Personal workspace"} · {modal.item?.mode}
                      </b>
                    </div>
                    <div>
                      <small>Deadline</small>
                      <b>{modal.item?.deadline || "—"}</b>
                    </div>
                    <div>
                      <small>Status</small>
                      <Badge>{modal.item?.status}</Badge>
                    </div>
                  </div>
                  <h3>Required skills & eligibility</h3>
                  <p>{modal.item?.skills || "A curious mindset and a willingness to learn."}</p>
                  <p className="muted">
                    Open to students and independent learners from all backgrounds. Relevant
                    experience or projects are welcome.
                  </p>
                  <h3>What you’ll gain</h3>
                  <p className="muted">
                    Practical experience, mentorship, collaboration, and a chance to put your
                    learning into practice.
                  </p>
                </div>
                <div className="modal-footer">
                  <Button secondary onClick={() => setModal({ ...modal, kind: "edit" })}>
                    <Icon name="edit" size={16} />
                    Edit record
                  </Button>
                  <Button
                    disabled={saving}
                    onClick={() => {
                      if (!modal.item) return;
                      persistStatusChange(modal.module, modal.item, "Saved");
                      setModal(null);
                    }}
                  >
                    Add to tracker <Icon name="plus" size={16} />
                  </Button>
                </div>
              </>
            ) : (
              <RecordForm
                module={modal.module}
                item={modal.item}
                saving={saving}
                cancel={() => setModal(null)}
                save={(item) => persistSaveRecord(modal.kind, modal.module, item)}
              />
            )}
          </div>
        </div>
      )}
    </>
  );
}

function RecordForm({
  module,
  item,
  saving = false,
  cancel,
  save,
}: {
  module: string;
  item?: RecordItem;
  saving?: boolean;
  cancel: () => void;
  save: (r: RecordItem) => void;
}) {
  const isSkill = module === "Skills",
    isGoal = module === "Goals & Milestones",
    isHack = module === "Hackathons",
    isEvent = module === "Calendar";
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        const get = (s: string) => String(f.get(s) || "");
        save({
          ...item,
          id: item?.id || 0,
          name: get("name"),
          organization: get("organization") || item?.organization || "",
          category: get("category") || item?.category || "",
          location: get("location") || item?.location || "",
          mode: get("mode") || item?.mode || "",
          deadline: get("deadline") || item?.deadline || "",
          status: get("status") || item?.status || "",
          progress: Number(f.get("progress") ?? item?.progress ?? 0),
          skills: get("skills") || item?.skills || "",
          notes: get("notes"),
        });
      }}
    >
      <div className="modal-body form-grid">
        <label className="field full">
          {isSkill ? "Skill" : isGoal ? "Goal" : isEvent ? "Event" : "Opportunity"} name
          <input
            name="name"
            defaultValue={item?.name}
            placeholder="Give it a clear, descriptive name"
            required
          />
        </label>
        {!isSkill && !isGoal && (
          <label className="field">
            {isHack ? "Organizer" : "Company / Organization"}
            <input name="organization" defaultValue={item?.organization} required />
          </label>
        )}
        <label className="field">
          {isHack ? "Theme" : "Category / Domain"}
          <input
            name="category"
            defaultValue={item?.category}
            placeholder={isSkill ? "Programming" : isGoal ? "Career" : "Technology"}
            required
          />
        </label>
        {!isSkill && !isGoal && (
          <>
            <label className="field">
              Location
              <input name="location" defaultValue={item?.location} />
            </label>
            <label className="field">
              {isEvent ? "Time" : isHack ? "Participation mode" : "Work mode"}
              <input
                name="mode"
                defaultValue={item?.mode}
                placeholder={isEvent ? "10:00" : "Remote / Hybrid / Onsite"}
              />
            </label>
          </>
        )}
        {!isSkill && (
          <label className="field">
            {isHack ? "Registration deadline" : isEvent ? "Event date" : "Deadline"}
            <input name="deadline" type="date" defaultValue={item?.deadline} required />
          </label>
        )}
        {isHack ? (
          <>
            <label className="field">
              Event date
              <input type="date" name="eventDate" />
            </label>
            <label className="field">
              Team size
              <input type="number" name="teamSize" min="1" placeholder="2–4" />
            </label>
            <label className="field">
              Prize information
              <input name="prize" placeholder="$10,000 prize pool" />
            </label>
          </>
        ) : !isSkill && !isGoal && !isEvent ? (
          <>
            <label className="field">
              Duration
              <input name="duration" placeholder="3 months" />
            </label>
            <label className="field">
              Stipend
              <input name="stipend" placeholder="$1,000 / month" />
            </label>
          </>
        ) : null}
        <label className="field">
          {isSkill ? "Proficiency" : "Status"}
          <select name="status" defaultValue={item?.status}>
            {(isSkill
              ? ["Beginner", "Intermediate", "Advanced", "Expert"]
              : isGoal
                ? ["Not Started", "In Progress", "Completed", "On Hold"]
                : isEvent
                  ? ["Upcoming", "Completed", "Cancelled"]
                  : [
                      "Saved",
                      "Applied",
                      "Under Review",
                      "Shortlisted",
                      "Interview",
                      "Selected",
                      "Rejected",
                      "Registered",
                    ]
            ).map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        {(isSkill || isGoal) && (
          <label className="field">
            Progress (%)
            <input
              name="progress"
              type="number"
              min="0"
              max="100"
              defaultValue={item?.progress || 0}
            />
          </label>
        )}
        {!isSkill && !isGoal && !isEvent && (
          <>
            <label className="field full">
              {isHack ? "Required technologies" : "Required skills"}
              <input
                name="skills"
                defaultValue={item?.skills}
                placeholder="Python, React, Communication"
              />
            </label>
            <label className="field full">
              {isHack ? "Registration" : "Application"} link
              <input name="link" type="url" placeholder="https://" />
            </label>
          </>
        )}
        {isEvent && (
          <label className="field">
            Reminder
            <select name="reminder">
              <option>30 minutes before</option>
              <option>1 day before</option>
              <option>1 week before</option>
            </select>
          </label>
        )}
        <label className="field full">
          Notes
          <textarea
            name="notes"
            defaultValue={String(item?.notes || "")}
            placeholder="A little context for your future self…"
            rows={3}
          />
        </label>
      </div>
      <div className="modal-footer">
        <Button secondary onClick={cancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving
            ? "Saving…"
            : item
              ? "Save changes"
              : `Save ${isSkill ? "skill" : isGoal ? "goal" : isEvent ? "event" : isHack ? "hackathon" : "internship"}`}
          <Icon name="check" size={17} />
        </Button>
      </div>
    </form>
  );
}
function Profile({
  user,
  skills,
  profileDetails,
  onSaveProfile,
}: {
  user: AuthUser | null;
  skills: RecordItem[];
  profileDetails: Record<string, string>;
  onSaveProfile: (name: string, details: Record<string, string>) => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const displayName = user?.name || "Student";
  const displayEmail = user?.email || "";
  return (
    <div className="profile-layout">
      <aside className="panel profile-summary">
        <span className="avatar large">{getInitials(displayName)}</span>
        <h2>{displayName}</h2>
        <p>@{displayName.toLowerCase().replace(/\s+/g, "")}</p>
        {user?.id && (
          <p className="small muted" title={user.id}>
            MySQL User ID: {user.id.slice(0, 8)}…
          </p>
        )}
        <Badge color="green">Open to opportunities</Badge>
        <hr />
        <div className="section-heading">
          <b>Profile completeness</b>
          <b>75%</b>
        </div>
        <Progress value={75} />
        <p className="small muted">Add your resume to make your next move.</p>
        <Button secondary onClick={() => setEditing(!editing)}>
          <Icon name="edit" size={16} />
          {editing ? "Cancel editing" : "Edit profile"}
        </Button>
      </aside>
      <form
        className="panel profile-form"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          const nextDetails: Record<string, string> = {};
          f.forEach((v, k) => {
            if (typeof v === "string") nextDetails[k] = v;
          });
          const nextName = (nextDetails["Full name"] || displayName).trim();
          await onSaveProfile(nextName, nextDetails);
          setEditing(false);
        }}
      >
        <h2>Your story, so far.</h2>
        <p className="muted">The details that make your journey yours.</p>
        <div className="form-grid">
          {[
            ["Full name", displayName],
            ["Username", profileDetails["Username"] || displayName.toLowerCase().replace(/\s+/g, "")],
            ["Email address", displayEmail],
            ["Mobile number", profileDetails["Mobile number"] || ""],
            ["Country", profileDetails["Country"] || "India"],
            ["Institution", profileDetails["Institution"] || ""],
            ["Degree / Class", profileDetails["Degree / Class"] || ""],
            ["Department", profileDetails["Department"] || ""],
            ["Academic status", profileDetails["Academic status"] || "Currently Studying"],
            ["Career goal", profileDetails["Career goal"] || ""],
            ["LinkedIn", profileDetails["LinkedIn"] || ""],
            ["GitHub", profileDetails["GitHub"] || ""],
          ].map(([l, v]) => (
            <label className="field" key={l}>
              {l}
              <input name={l} defaultValue={v} disabled={!editing || l === "Email address"} />
            </label>
          ))}
          <label className="field full">
            Resume
            <input type="file" accept=".pdf,.doc,.docx" disabled={!editing} />
          </label>
          <div className="full">
            <h3>Skills</h3>
            <div className="tags">
              {skills.length > 0 ? (
                skills.map((s) => <span key={s.id}>{s.name}</span>)
              ) : (
                <span className="muted">No skills added yet</span>
              )}
            </div>
            <h3>Certifications & achievements</h3>
            <p className="muted">Tracked inside your SkillTrack workspace</p>
          </div>
        </div>
        {editing && (
          <div className="form-bottom">
            <Button secondary onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit">Save changes</Button>
          </div>
        )}
      </form>
    </div>
  );
}
function Settings({
  user,
  notify,
  onUpdateName,
  logout,
}: {
  user: AuthUser | null;
  notify: (s: string) => void;
  onUpdateName: (name: string) => Promise<void>;
  logout: () => void;
}) {
  const [tab, setTab] = useState("Account");
  const [displayName, setDisplayName] = useState(user?.name || "");
  useEffect(() => {
    setDisplayName(user?.name || "");
  }, [user?.name]);
  return (
    <div className="settings-layout">
      <nav className="settings-nav">
        {[
          "Account",
          "Password",
          "Notifications",
          "Email preferences",
          "Privacy",
          "Account management",
        ].map((t) => (
          <button className={tab === t ? "active" : ""} key={t} onClick={() => setTab(t)}>
            {t}
            <Icon name="chevron" size={15} />
          </button>
        ))}
      </nav>
      <form
        className="panel settings-panel"
        onSubmit={async (e) => {
          e.preventDefault();
          if (tab === "Account" && displayName.trim().length >= 2) {
            try {
              await onUpdateName(displayName.trim());
            } catch (err) {
              notify(err instanceof Error ? err.message : "Failed to save account name");
            }
            return;
          }
          notify("Preferences saved to MySQL workspace");
        }}
      >
        <h2>{tab}</h2>
        <p className="muted">A workspace that works the way you do.</p>
        {tab === "Account" ? (
          <div className="form-grid">
            <label className="field">
              Display name
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
                minLength={2}
              />
            </label>
            <label className="field">
              Email
              <input type="email" defaultValue={user?.email || ""} disabled />
            </label>
            <label className="field">
              Language
              <select>
                <option>English</option>
                <option>Hindi</option>
                <option>French</option>
              </select>
            </label>
            <label className="field">
              Timezone
              <select>
                <option>India Standard Time (UTC+5:30)</option>
                <option>Coordinated Universal Time</option>
              </select>
            </label>
          </div>
        ) : tab === "Password" ? (
          <div className="form-grid">
            {["Current password", "New password", "Confirm new password"].map((l) => (
              <label className="field full" key={l}>
                {l}
                <input type="password" required minLength={8} />
              </label>
            ))}
            <p className="form-note full">Password updates require re-authentication.</p>
          </div>
        ) : tab === "Account management" ? (
          <>
            <p className="muted">
              Your SkillTrack records are stored persistently in the MySQL skilltrack database.
            </p>
            <Button secondary onClick={logout}>
              <Icon name="logout" size={16} />
              Log out
            </Button>
          </>
        ) : (
          <div>
            {(tab === "Privacy"
              ? [
                  "Public profile visibility",
                  "Show my education",
                  "Show my skills",
                  "Allow opportunity recommendations",
                ]
              : tab === "Email preferences"
                ? [
                    "Weekly opportunity digest",
                    "Application updates",
                    "Deadline reminders",
                    "Product news",
                  ]
                : [
                    "Application deadlines",
                    "Interview reminders",
                    "Hackathon reminders",
                    "Goal and milestone updates",
                    "Skill learning reminders",
                  ]
            ).map((t, i) => (
              <label className="toggle-row" key={t}>
                <div>
                  <b>{t}</b>
                  <small>Keep your growth journey in sync.</small>
                </div>
                <input type="checkbox" role="switch" defaultChecked={i !== 3} />
              </label>
            ))}
          </div>
        )}
        <div className="form-bottom">
          <Button type="submit">Save preferences</Button>
        </div>
      </form>
    </div>
  );
}
function Roadmap({
  steps,
  setSteps,
  notify,
}: {
  steps: typeof defaultRoadmapSteps;
  setSteps: (next: typeof defaultRoadmapSteps) => void;
  notify: (s: string) => void;
}) {
  const [newStep, setNewStep] = useState("");
  return (
    <>
      <div className="roadmap-banner">
        <div>
          <Badge>YOUR NORTH STAR</Badge>
          <h2>Become a Product Designer</h2>
          <p>A path with purpose. One step at a time.</p>
        </div>
        <div>
          <b>{Math.round((steps.filter((s) => s.done).length / steps.length) * 100)}% complete</b>
          <Progress value={(steps.filter((s) => s.done).length / steps.length) * 100} />
        </div>
      </div>
      <div className="roadmap-steps">
        {steps.map((s, i) => (
          <article className={`panel roadmap-step ${s.done ? "done" : ""}`} key={i}>
            <button
              className="step-number"
              aria-label="Toggle step complete"
              onClick={() => setSteps(steps.map((x, n) => (n === i ? { ...x, done: !x.done } : x)))}
            >
              {s.done ? <Icon name="check" /> : String(i + 1).padStart(2, "0")}
            </button>
            <div>
              <Badge color={s.done ? "green" : "violet"}>
                {s.done ? "Completed" : i === 2 ? "In progress" : "Up next"}
              </Badge>
              <input
                className="step-title"
                aria-label="Step title"
                value={s.name}
                onChange={(e) =>
                  setSteps(steps.map((x, n) => (n === i ? { ...x, name: e.target.value } : x)))
                }
              />
              <p>{s.description}</p>
              <div className="tags">
                <span>
                  {i === 0
                    ? "Learning resources"
                    : i === 1
                      ? "Python · React"
                      : i === 2
                        ? "Portfolio project"
                        : "Recommended courses"}
                </span>
              </div>
            </div>
            <button
              className="icon-button"
              aria-label="Delete step"
              onClick={() => {
                setSteps(steps.filter((_, n) => n !== i));
                notify("Roadmap step removed");
              }}
            >
              <Icon name="trash" size={17} />
            </button>
          </article>
        ))}
      </div>
      <form
        className="add-roadmap"
        onSubmit={(e) => {
          e.preventDefault();
          setSteps([
            ...steps,
            {
              name: newStep,
              description: "Your next step toward a future you believe in.",
              done: false,
            },
          ]);
          setNewStep("");
          notify("Roadmap step added");
        }}
      >
        <input
          placeholder="What’s your next step?"
          value={newStep}
          onChange={(e) => setNewStep(e.target.value)}
          required
        />
        <Button type="submit">
          <Icon name="plus" size={17} />
          Add a step
        </Button>
      </form>
    </>
  );
}
