import fs from "fs";
import readline from "readline";
import axios from "axios";
const SERVICE_NAME = process.env.SERVICE_NAME;
const ENVIRONMENT = process.env.ENVIRONMENT;
const LOG_AGGREGATOR_URL = process.env.LOG_AGGREGATOR_URL;
const logFile = "/var/log/app/app.log";
async function sendLog(log) {
    try {
        await axios.post(LOG_AGGREGATOR_URL, log);
    }
    catch (error) {
        console.error("Failed to send log");
    }
}
function start() {
    const stream = fs.createReadStream(logFile, {
        encoding: "utf-8",
        flags: "r"
    });
    const rl = readline.createInterface({ input: stream });
    rl.on("line", async (line) => {
        if (!line.trim())
            return;
        try {
            const parsed = JSON.parse(line);
            const enriched = {
                ...parsed,
                service_name: SERVICE_NAME,
                environment: ENVIRONMENT
            };
            await sendLog(enriched);
        }
        catch (error) {
            console.error("Invalid log format");
        }
    });
}
start();
