import express, { Request, Response, NextFunction } from "express";
import fs from "fs";
import path from "path";

const app = express();

const PORT = Number(process.env.PORT) || 3002;
const SERVICE_NAME = process.env.SERVICE_NAME || "product-service";

const logDir = "/var/log/app";
const logFile = path.join(logDir, "app.log");

if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

let requestCount = 0;

function writeLog(level: string, message: string): void {
  const logEntry = {
    level,
    message,
    timestamp: new Date().toISOString()
  };

  fs.appendFileSync(logFile, JSON.stringify(logEntry) + "\n");
}

app.use((req: Request, res: Response, next: NextFunction) => {
  requestCount++;
  next();
});

app.get("/health", (req: Request, res: Response) => {
  res.status(200).send("OK");
});

app.get("/metrics", (req: Request, res: Response) => {
  res.setHeader("Content-Type", "text/plain");
  res.send(
`# HELP http_requests_total Total number of HTTP requests
# TYPE http_requests_total counter
http_requests_total ${requestCount}`
  );
});

app.get("/test", (req: Request, res: Response) => {
  writeLog("info", "Product test endpoint called");
  res.send("Product log generated");
});

app.listen(PORT, () => {
  writeLog("info", `${SERVICE_NAME} started`);
  console.log(`${SERVICE_NAME} running on port ${PORT}`);
});