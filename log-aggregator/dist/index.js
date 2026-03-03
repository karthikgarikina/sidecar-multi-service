import express from "express";
const app = express();
app.use(express.json());
const PORT = 8080;
let logs = [];
app.post("/logs", (req, res) => {
    logs.push(req.body);
    if (logs.length > 10) {
        logs.shift();
    }
    res.status(202).send("Accepted");
});
app.get("/logs", (req, res) => {
    res.json(logs);
});
app.get("/health", (req, res) => {
    res.status(200).send("OK");
});
app.listen(PORT, () => {
    console.log(`Log aggregator running on port ${PORT}`);
});
