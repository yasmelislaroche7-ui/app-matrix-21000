import type { Express } from "express";
import { createServer } from "http";

// Define tus rutas API aquí
export async function registerRoutes(app: Express) {
  const httpServer = createServer(app);
  
  // Rutas base
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });
  
  return httpServer;
}
