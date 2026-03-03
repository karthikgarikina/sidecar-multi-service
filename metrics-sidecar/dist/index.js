import express from "express";
import axios from "axios";
const SERVICE_NAME = process.env.SERVICE_NAME;
const ENVIRONMENT = process.env.ENVIRONMENT;
const APP_METRICS_URL = process.env.APP_METRICS_URL;
const PORT = Number(process.env.PORT) || 9100;
let enrichedMetrics = "";
async function scrapeMetrics() {
    try {
        const response = await axios.get(APP_METRICS_URL);
        const lines = response.data.split("\n");
        const processed = lines.map((line) => {
            if (line.startsWith("#") || line.trim() === "") {
                return line;
            }
            const [metricPart, value] = line.split(" ");
            if (metricPart.includes("{")) {
                return metricPart.replace("}", `,service_name="${SERVICE_NAME}",environment="${ENVIRONMENT}"}`) + " " + value;
            }
            else {
                return `${metricPart}{service_name="${SERVICE_NAME}",environment="${ENVIRONMENT}"} ${value}`;
            }
        });
        enrichedMetrics = processed.join("\n");
    }
    catch (error) {
        console.error("Error scraping metrics");
    }
}
setInterval(scrapeMetrics, 15000);
const app = express();
app.get("/metrics", (req, res) => {
    res.setHeader("Content-Type", "text/plain");
    res.send(enrichedMetrics);
});
app.listen(PORT, () => {
    console.log(`Metrics sidecar running on port ${PORT}`);
});
