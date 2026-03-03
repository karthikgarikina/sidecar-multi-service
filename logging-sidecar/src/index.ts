import fs from "fs";
import axios from "axios";

const SERVICE_NAME = process.env.SERVICE_NAME!;
const ENVIRONMENT = process.env.ENVIRONMENT!;
const LOG_AGGREGATOR_URL = process.env.LOG_AGGREGATOR_URL!;

const logFile = "/var/log/app/app.log";

let fileSize = 0;

async function sendLog(log: any) {
  try {
    await axios.post(LOG_AGGREGATOR_URL, log);
  } catch (error) {
    console.error("Failed to send log");
  }
}

function watchFile() {
  fs.watchFile(logFile, { interval: 1000 }, async () => {
    const stats = fs.statSync(logFile);

    if (stats.size > fileSize) {
      const stream = fs.createReadStream(logFile, {
        start: fileSize,
        end: stats.size
      });

      let data = "";

      stream.on("data", chunk => {
        data += chunk;
      });

      stream.on("end", async () => {
        const lines = data.split("\n").filter(Boolean);

        for (const line of lines) {
          try {
            const parsed = JSON.parse(line);

            const enriched = {
              ...parsed,
              service_name: SERVICE_NAME,
              environment: ENVIRONMENT
            };

            await sendLog(enriched);
          } catch {
            console.error("Invalid log format");
          }
        }
      });

      fileSize = stats.size;
    }
  });
}

console.log("Logging sidecar started...");
watchFile();