import helmet from "helmet";
import rateLimit from "express-rate-limit";
import cors from "cors";
import { type Request, Response, NextFunction, type Express } from "express";
import * as validator from "validator";

// CORS Configuration
export const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(",") || [
    "http://localhost:5000",
    "http://localhost:3000",
    "http://localhost:5173",
  ],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
  maxAge: 86400, // 24 hours
};

// Rate Limiting - API endpoints
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  skip: (req: Request) => {
    // Skip rate limiting for health checks
    return req.path === "/health";
  },
});

// Rate Limiting - Authentication endpoints (stricter)
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: "Too many authentication attempts, please try again later.",
  skipSuccessfulRequests: true, // Don't count successful requests
});

// Rate Limiting - Chat endpoints (prevent spam)
export const chatLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 10, // limit each IP to 10 messages per minute
  message: "Too many messages, please slow down.",
});

// Rate Limiting - Websocket connections
export const wsLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5, // limit each IP to 5 connections per minute
  message: "Too many WebSocket connections, please try again later.",
  skip: (req: Request) => req.path !== "/ws",
});

// Input Sanitization - prevent XSS
export function sanitizeInput(input: string): string {
  if (typeof input !== "string") {
    return "";
  }
  
  // Escape HTML
  let sanitized = validator.escape(input);
  
  // Remove any script-like patterns
  sanitized = sanitized.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "");
  
  // Trim whitespace
  sanitized = sanitized.trim();
  
  // Limit length to prevent storage attacks
  if (sanitized.length > 5000) {
    sanitized = sanitized.substring(0, 5000);
  }
  
  return sanitized;
}

// Wallet address validation
export function isValidWalletAddress(address: string): boolean {
  if (typeof address !== "string") return false;
  
  // Ethereum address format: 0x + 40 hex characters
  const ethAddressRegex = /^0x[a-fA-F0-9]{40}$/;
  
  return ethAddressRegex.test(address);
}

// Input validation middleware
export function validateWalletAddress(req: Request, res: Response, next: NextFunction) {
  const walletAddress = 
    req.body.walletAddress ||
    req.body.wallet_address ||
    req.query.walletAddress ||
    req.params.walletAddress;

  if (walletAddress && !isValidWalletAddress(walletAddress)) {
    return res.status(400).json({ error: "Invalid wallet address format" });
  }

  next();
}

// Request logging for security events
export function logSecurityEvent(
  req: Request,
  eventType: string,
  details: Record<string, any> = {}
) {
  const timestamp = new Date().toISOString();
  const ip = req.ip || req.connection.remoteAddress || "unknown";
  const userAgent = req.get("user-agent") || "unknown";

  console.log(`[SECURITY] ${timestamp} | Event: ${eventType} | IP: ${ip} | Path: ${req.path}`, details);
}

// Helmet security middleware configuration
export const helmetConfig = helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "https://api.coingecko.com", "wss:", "ws:"],
      fontSrc: ["'self'", "https:", "data:"],
      frameSrc: ["'none'"],
      objectSrc: ["'none'"],
    },
  },
  crossOriginEmbedderPolicy: false,
  crossOriginResourcePolicy: { policy: "cross-origin" },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  noSniff: true,
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  xssFilter: true,
});

// CSRF Token generation (for future use)
export function generateCSRFToken(): string {
  const crypto = require("crypto");
  return crypto.randomBytes(32).toString("hex");
}

// Request body size limit to prevent large payload attacks
export const bodyLimitMiddleware = [
  { limit: "1mb" },
  { limit: "1mb", extended: false },
];

// SQL Injection prevention (using Drizzle ORM + parameterized queries)
// Already handled by using Drizzle ORM which uses parameterized queries

// Setup all security middleware
export function setupSecurityMiddleware(app: Express): void {
  // Helmet for security headers
  app.use(helmetConfig);

  // CORS
  app.use(cors(corsOptions));

  // Rate limiting
  app.use("/api/", apiLimiter);
  app.use("/api/chat/", chatLimiter);

  // Request logging
  app.use((req: Request, res: Response, next: NextFunction) => {
    // Log potentially suspicious requests
    if (req.method !== "GET" && req.method !== "OPTIONS") {
      logSecurityEvent(req, "REQUEST", {
        method: req.method,
        contentLength: req.get("content-length"),
      });
    }
    next();
  });

  // Input validation
  app.use(validateWalletAddress);
}
