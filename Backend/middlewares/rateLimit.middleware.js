const sweepIntervalMs = 60_000;

export const createRateLimiter = ({
  windowMs,
  max,
  message,
  keyPrefix,
}) => {
  const windows = new Map();
  let nextSweepAt = Date.now() + sweepIntervalMs;

  return (req, res, next) => {
    const now = Date.now();
    if (now >= nextSweepAt) {
      for (const [key, entry] of windows) {
        if (entry.resetAt <= now) windows.delete(key);
      }
      nextSweepAt = now + sweepIntervalMs;
    }

    const key = `${keyPrefix}:${req.ip || req.socket.remoteAddress || "unknown"}`;
    let entry = windows.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      windows.set(key, entry);
    }

    const remaining = Math.max(0, max - entry.count);
    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));

    if (entry.count >= max) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
      return res.status(429).json({ success: false, message });
    }

    entry.count += 1;
    res.setHeader("RateLimit-Remaining", String(Math.max(0, max - entry.count)));
    return next();
  };
};

export const registerRateLimit = createRateLimiter({
  keyPrefix: "register",
  windowMs: 60 * 60 * 1000,
  max: 8,
  message: "Too many registration attempts. Try again in an hour.",
});

export const loginRateLimit = createRateLimiter({
  keyPrefix: "login",
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many login attempts. Try again in 15 minutes.",
});

export const otpSendRateLimit = createRateLimiter({
  keyPrefix: "otp-send",
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: "Too many verification code requests. Try again in 15 minutes.",
});

export const otpVerifyRateLimit = createRateLimiter({
  keyPrefix: "otp-verify",
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many verification attempts. Request a new code and try again later.",
});

export const passwordResetRateLimit = createRateLimiter({
  keyPrefix: "password-reset",
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many password reset attempts. Try again in an hour.",
});
