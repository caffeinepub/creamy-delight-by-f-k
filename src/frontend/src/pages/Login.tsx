import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { isMobileRegistered, useAuth } from "@/context/AuthContext";
import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

const OTP_EXPIRY_SECONDS = 300; // 5 minutes

function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

interface OTPState {
  otp: string;
  expiresAt: number;
}

type ForgotStep = "mobile" | "otp" | "newpassword";

export default function Login() {
  const { login, signup, adminLogin, resetCustomerPassword } = useAuth();
  const navigate = useNavigate();

  const [loginForm, setLoginForm] = useState({ mobile: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    name: "",
    mobile: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  // OTP step state (signup)
  const [otpState, setOtpState] = useState<OTPState | null>(null);
  const [otpInput, setOtpInput] = useState("");
  const [otpError, setOtpError] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Forgot password state
  const [forgotStep, setForgotStep] = useState<ForgotStep | null>(null);
  const [forgotMobile, setForgotMobile] = useState("");
  const [forgotOtpState, setForgotOtpState] = useState<OTPState | null>(null);
  const [forgotOtpInput, setForgotOtpInput] = useState("");
  const [forgotOtpError, setForgotOtpError] = useState("");
  const [forgotTimeLeft, setForgotTimeLeft] = useState(0);
  const forgotTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState("");

  // Countdown timer for signup OTP
  useEffect(() => {
    if (!otpState) return;
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.floor((otpState.expiresAt - Date.now()) / 1000),
      );
      setTimeLeft(remaining);
      if (remaining <= 0 && timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [otpState]);

  // Countdown timer for forgot password OTP
  useEffect(() => {
    if (!forgotOtpState) return;
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.floor((forgotOtpState.expiresAt - Date.now()) / 1000),
      );
      setForgotTimeLeft(remaining);
      if (remaining <= 0 && forgotTimerRef.current) {
        clearInterval(forgotTimerRef.current);
      }
    };
    tick();
    forgotTimerRef.current = setInterval(tick, 1000);
    return () => {
      if (forgotTimerRef.current) clearInterval(forgotTimerRef.current);
    };
  }, [forgotOtpState]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginForm.mobile || !loginForm.password) {
      toast.error("Please enter your mobile number and password.");
      return;
    }
    // Silent admin detection
    if (loginForm.mobile.trim() === "9898284698" && loginForm.password) {
      const ok = adminLogin("admin", loginForm.password);
      if (ok) {
        navigate({ to: "/admin" });
        return;
      }
    }
    const ok = login(loginForm.mobile, loginForm.password);
    if (ok) {
      toast.success("Welcome back!");
      navigate({ to: "/" });
    } else {
      toast.error("Incorrect mobile number or password.");
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupForm.name || !signupForm.mobile || !signupForm.password) {
      toast.error("Please fill in name, mobile number, and password.");
      return;
    }
    if (signupForm.mobile.length < 10) {
      toast.error("Please enter a valid mobile number.");
      return;
    }
    if (signupForm.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (signupForm.password !== signupForm.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    if (isMobileRegistered(signupForm.mobile)) {
      toast.error("This mobile number is already registered. Please log in.");
      return;
    }
    // Generate OTP and show verification step
    const newOtp = generateOTP();
    setOtpState({
      otp: newOtp,
      expiresAt: Date.now() + OTP_EXPIRY_SECONDS * 1000,
    });
    setOtpInput("");
    setOtpError("");
  };

  const handleResendOTP = () => {
    const newOtp = generateOTP();
    setOtpState({
      otp: newOtp,
      expiresAt: Date.now() + OTP_EXPIRY_SECONDS * 1000,
    });
    setOtpInput("");
    setOtpError("");
    toast.success("New OTP generated.");
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpState) return;
    if (Date.now() > otpState.expiresAt) {
      setOtpError("OTP expired. Please resend.");
      return;
    }
    if (otpInput !== otpState.otp) {
      setOtpError("Incorrect OTP. Please try again.");
      return;
    }
    // OTP verified — create account
    const ok = signup(
      signupForm.name,
      signupForm.mobile,
      signupForm.password,
      signupForm.email || undefined,
    );
    if (ok) {
      toast.success("Account created! Welcome to Creamy Delight.");
      navigate({ to: "/" });
    } else {
      toast.error("This mobile number is already registered. Please log in.");
      setOtpState(null);
    }
  };

  // ----- Forgot Password Handlers -----
  const handleForgotMobileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotMobile || forgotMobile.length < 10) {
      toast.error("Please enter a valid mobile number.");
      return;
    }
    if (!isMobileRegistered(forgotMobile)) {
      toast.error("No account found with this mobile number.");
      return;
    }
    const newOtp = generateOTP();
    setForgotOtpState({
      otp: newOtp,
      expiresAt: Date.now() + OTP_EXPIRY_SECONDS * 1000,
    });
    setForgotOtpInput("");
    setForgotOtpError("");
    setForgotStep("otp");
  };

  const handleForgotResendOTP = () => {
    const newOtp = generateOTP();
    setForgotOtpState({
      otp: newOtp,
      expiresAt: Date.now() + OTP_EXPIRY_SECONDS * 1000,
    });
    setForgotOtpInput("");
    setForgotOtpError("");
    toast.success("New OTP generated.");
  };

  const handleForgotVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtpState) return;
    if (Date.now() > forgotOtpState.expiresAt) {
      setForgotOtpError("OTP expired. Please resend.");
      return;
    }
    if (forgotOtpInput !== forgotOtpState.otp) {
      setForgotOtpError("Incorrect OTP. Please try again.");
      return;
    }
    setForgotStep("newpassword");
  };

  const handleForgotSetPassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotNewPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    const ok = resetCustomerPassword(forgotMobile, forgotNewPassword);
    if (ok) {
      toast.success("Password reset successfully! Please log in.");
      setForgotStep(null);
      setForgotMobile("");
      setForgotNewPassword("");
      setForgotConfirmPassword("");
      setForgotOtpState(null);
    } else {
      toast.error("Failed to reset password. Please try again.");
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60)
      .toString()
      .padStart(2, "0");
    const s = (secs % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  const isOtpExpired = otpState ? Date.now() > otpState.expiresAt : false;
  const isForgotOtpExpired = forgotOtpState
    ? Date.now() > forgotOtpState.expiresAt
    : false;

  // ----- Forgot Password UI -----
  if (forgotStep) {
    return (
      <main className="min-h-[80vh] flex items-center justify-center px-4 py-10">
        <motion.div
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="text-center mb-8">
            <h1 className="font-display text-3xl font-bold text-foreground mb-2">
              Reset Password
            </h1>
            <p className="text-muted-foreground">
              Recover access to your account
            </p>
          </div>

          <div className="bg-card rounded-3xl shadow-card p-8">
            <button
              type="button"
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
              onClick={() => {
                setForgotStep(null);
                setForgotMobile("");
                setForgotOtpState(null);
              }}
              data-ocid="forgot.cancel_button"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to login
            </button>

            {forgotStep === "mobile" && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="font-display text-xl font-bold text-foreground mb-1">
                  Enter Mobile Number
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  We&apos;ll send an OTP to verify your identity.
                </p>
                <form onSubmit={handleForgotMobileSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="forgot-mobile">Mobile Number</Label>
                    <Input
                      id="forgot-mobile"
                      type="tel"
                      placeholder="9876543210"
                      className="mt-1 rounded-xl"
                      value={forgotMobile}
                      onChange={(e) =>
                        setForgotMobile(e.target.value.replace(/\D/g, ""))
                      }
                      data-ocid="forgot.input"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
                    data-ocid="forgot.submit_button"
                  >
                    Send OTP
                  </Button>
                </form>
              </motion.div>
            )}

            {forgotStep === "otp" && forgotOtpState && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="font-display text-xl font-bold text-foreground mb-1">
                  Verify OTP
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  OTP sent to{" "}
                  <span className="font-semibold text-foreground">
                    {forgotMobile}
                  </span>
                </p>

                <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5">
                  <p className="text-xs text-amber-700 font-medium uppercase tracking-wide mb-0.5">
                    Demo Mode
                  </p>
                  <p className="text-sm text-amber-900">
                    Your OTP is:{" "}
                    <span className="font-bold text-lg tracking-widest">
                      {forgotOtpState.otp}
                    </span>
                  </p>
                </div>

                <form onSubmit={handleForgotVerifyOTP} className="space-y-4">
                  <div>
                    <Label htmlFor="forgot-otp">Enter OTP</Label>
                    <Input
                      id="forgot-otp"
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      maxLength={6}
                      placeholder="6-digit OTP"
                      className="mt-1 rounded-xl text-center text-xl tracking-widest font-mono"
                      value={forgotOtpInput}
                      onChange={(e) => {
                        setForgotOtpInput(e.target.value.replace(/\D/g, ""));
                        setForgotOtpError("");
                      }}
                      data-ocid="forgot.input"
                    />
                    {forgotOtpError && (
                      <p
                        className="text-xs text-destructive mt-1"
                        data-ocid="forgot.error_state"
                      >
                        {forgotOtpError}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span
                      className={`font-mono ${
                        forgotTimeLeft <= 30
                          ? "text-destructive"
                          : "text-muted-foreground"
                      }`}
                    >
                      {forgotTimeLeft > 0
                        ? `Expires in ${formatTime(forgotTimeLeft)}`
                        : "OTP expired"}
                    </span>
                    <button
                      type="button"
                      className="flex items-center gap-1 text-primary hover:underline"
                      onClick={handleForgotResendOTP}
                      data-ocid="forgot.secondary_button"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Resend OTP
                    </button>
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
                    disabled={isForgotOtpExpired || forgotOtpInput.length < 6}
                    data-ocid="forgot.submit_button"
                  >
                    Verify OTP
                  </Button>
                </form>
              </motion.div>
            )}

            {forgotStep === "newpassword" && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="font-display text-xl font-bold text-foreground mb-1">
                  Set New Password
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Choose a strong password for your account.
                </p>
                <form onSubmit={handleForgotSetPassword} className="space-y-4">
                  <div>
                    <Label htmlFor="forgot-new-password">New Password</Label>
                    <Input
                      id="forgot-new-password"
                      type="password"
                      placeholder="Min. 6 characters"
                      className="mt-1 rounded-xl"
                      value={forgotNewPassword}
                      onChange={(e) => setForgotNewPassword(e.target.value)}
                      data-ocid="forgot.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="forgot-confirm-password">
                      Confirm Password
                    </Label>
                    <Input
                      id="forgot-confirm-password"
                      type="password"
                      placeholder="Repeat your password"
                      className="mt-1 rounded-xl"
                      value={forgotConfirmPassword}
                      onChange={(e) => setForgotConfirmPassword(e.target.value)}
                      data-ocid="forgot.input"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
                    data-ocid="forgot.submit_button"
                  >
                    Reset Password
                  </Button>
                </form>
              </motion.div>
            )}
          </div>
        </motion.div>
      </main>
    );
  }

  return (
    <main className="min-h-[80vh] flex items-center justify-center px-4 py-10">
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="text-center mb-8">
          <h1 className="font-display text-3xl font-bold text-foreground mb-2">
            Welcome
          </h1>
          <p className="text-muted-foreground">
            Sign in to track your orders and save favourites
          </p>
        </div>

        <div className="bg-card rounded-3xl shadow-card p-8">
          {/* OTP Verification Step */}
          {otpState ? (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <button
                type="button"
                className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
                onClick={() => setOtpState(null)}
                data-ocid="signup.cancel_button"
              >
                <ArrowLeft className="h-4 w-4" />
                Back to sign up
              </button>

              <h2 className="font-display text-xl font-bold text-foreground mb-1">
                Verify Your Mobile
              </h2>
              <p className="text-sm text-muted-foreground mb-4">
                A 6-digit OTP has been sent to{" "}
                <span className="font-semibold text-foreground">
                  {signupForm.mobile}
                </span>
              </p>

              {/* Demo OTP info box */}
              <div className="bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-5">
                <p className="text-xs text-amber-700 font-medium uppercase tracking-wide mb-0.5">
                  Demo Mode
                </p>
                <p className="text-sm text-amber-900">
                  Your OTP is:{" "}
                  <span className="font-bold text-lg tracking-widest">
                    {otpState.otp}
                  </span>
                </p>
              </div>

              <form onSubmit={handleVerifyOTP} className="space-y-4">
                <div>
                  <Label htmlFor="otp-input">Enter OTP</Label>
                  <Input
                    id="otp-input"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    placeholder="6-digit OTP"
                    className="mt-1 rounded-xl text-center text-xl tracking-widest font-mono"
                    value={otpInput}
                    onChange={(e) => {
                      setOtpInput(e.target.value.replace(/\D/g, ""));
                      setOtpError("");
                    }}
                    data-ocid="signup.input"
                  />
                  {otpError && (
                    <p
                      className="text-xs text-destructive mt-1"
                      data-ocid="signup.error_state"
                    >
                      {otpError}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-sm">
                  <span
                    className={`font-mono ${
                      timeLeft <= 30
                        ? "text-destructive"
                        : "text-muted-foreground"
                    }`}
                  >
                    {timeLeft > 0
                      ? `Expires in ${formatTime(timeLeft)}`
                      : "OTP expired"}
                  </span>
                  <button
                    type="button"
                    className="flex items-center gap-1 text-primary hover:underline disabled:opacity-50"
                    onClick={handleResendOTP}
                    data-ocid="signup.secondary_button"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Resend OTP
                  </button>
                </div>

                <Button
                  type="submit"
                  size="lg"
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
                  disabled={isOtpExpired || otpInput.length < 6}
                  data-ocid="signup.submit_button"
                >
                  Verify OTP
                </Button>
              </form>
            </motion.div>
          ) : (
            <Tabs defaultValue="login">
              <TabsList className="w-full mb-6 rounded-xl bg-muted">
                <TabsTrigger
                  value="login"
                  className="flex-1 rounded-lg"
                  data-ocid="login.tab"
                >
                  Log In
                </TabsTrigger>
                <TabsTrigger
                  value="signup"
                  className="flex-1 rounded-lg"
                  data-ocid="login.tab"
                >
                  Sign Up
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div>
                    <Label htmlFor="login-mobile">Mobile Number</Label>
                    <Input
                      id="login-mobile"
                      type="tel"
                      placeholder="9876543210"
                      className="mt-1 rounded-xl"
                      value={loginForm.mobile}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, mobile: e.target.value })
                      }
                      data-ocid="login.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="Enter your password"
                      className="mt-1 rounded-xl"
                      value={loginForm.password}
                      onChange={(e) =>
                        setLoginForm({ ...loginForm, password: e.target.value })
                      }
                      data-ocid="login.input"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
                    data-ocid="login.submit_button"
                  >
                    Log In
                  </Button>
                  <div className="text-center">
                    <button
                      type="button"
                      className="text-sm text-primary hover:underline"
                      onClick={() => {
                        setForgotMobile("");
                        setForgotStep("mobile");
                      }}
                      data-ocid="login.secondary_button"
                    >
                      Forgot Password?
                    </button>
                  </div>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <form onSubmit={handleSignupSubmit} className="space-y-4">
                  <div>
                    <Label htmlFor="signup-name">Full Name *</Label>
                    <Input
                      id="signup-name"
                      placeholder="Jane Smith"
                      className="mt-1 rounded-xl"
                      value={signupForm.name}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, name: e.target.value })
                      }
                      data-ocid="signup.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="signup-mobile">Mobile Number *</Label>
                    <Input
                      id="signup-mobile"
                      type="tel"
                      placeholder="9876543210"
                      className="mt-1 rounded-xl"
                      value={signupForm.mobile}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, mobile: e.target.value })
                      }
                      data-ocid="signup.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="signup-email">
                      Email{" "}
                      <span className="text-muted-foreground text-xs">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="jane@example.com"
                      className="mt-1 rounded-xl"
                      value={signupForm.email}
                      onChange={(e) =>
                        setSignupForm({ ...signupForm, email: e.target.value })
                      }
                      data-ocid="signup.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="signup-password">Password *</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Min. 6 characters"
                      className="mt-1 rounded-xl"
                      value={signupForm.password}
                      onChange={(e) =>
                        setSignupForm({
                          ...signupForm,
                          password: e.target.value,
                        })
                      }
                      data-ocid="signup.input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="signup-confirm">Confirm Password *</Label>
                    <Input
                      id="signup-confirm"
                      type="password"
                      placeholder="Repeat your password"
                      className="mt-1 rounded-xl"
                      value={signupForm.confirmPassword}
                      onChange={(e) =>
                        setSignupForm({
                          ...signupForm,
                          confirmPassword: e.target.value,
                        })
                      }
                      data-ocid="signup.input"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full bg-primary text-primary-foreground hover:bg-primary/90 rounded-2xl"
                    data-ocid="signup.submit_button"
                  >
                    Send OTP & Create Account
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </motion.div>
    </main>
  );
}
