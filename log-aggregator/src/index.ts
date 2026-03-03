import express, { Request, Response } from "express";

const app = express();
app.use(express.json());

const PORT = 8080;

let logs: any[] = [];

app.post("/logs", (req: Request, res: Response) => {
  logs.push(req.body);

  if (logs.length > 10) {
    logs.shift();
  }

  res.status(202).send("Accepted");
});

app.get("/logs", (req: Request, res: Response) => {
  res.json(logs);
});

app.get("/health", (req: Request, res: Response) => {
  res.status(200).send("OK");
});

app.listen(PORT, () => {
  console.log(`Log aggregator running on port ${PORT}`);
});