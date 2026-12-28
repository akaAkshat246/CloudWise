import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { estimate, validate } from "./engine.js";
import { randomUUID } from "node:crypto";
const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "8kb" }));
const Scenario = mongoose.model(
  "Scenario",
  new mongoose.Schema({
    _id: String,
    name: String,
    users: Number,
    storage: Number,
    dataOut: Number,
    size: String,
    traffic: [Number],
    osControl: Boolean,
    campusData: Boolean,
    readyMade: Boolean,
    publicCompute: Boolean,
    shared: Boolean,
  }),
);
const local = new Map();
const cloud = !!process.env.MONGO_URI;
if (cloud) await mongoose.connect(process.env.MONGO_URI, { maxPoolSize: 10 });
else if (process.env.NODE_ENV === "production")
  throw Error("Set MONGO_URI in production");
app.get("/health", (req, res) =>
  res.json({
    roll_no: process.env.ROLL_NO || "SET_ROLL_NO",
    problem: 2,
    commit: (
      process.env.RENDER_GIT_COMMIT ||
      process.env.COMMIT_SHA ||
      "local"
    ).slice(0, 7),
    database: cloud
      ? mongoose.connection.readyState === 1
        ? "atlas"
        : "offline"
      : "demo",
  }),
);
app.post("/api/estimate", (req, res) => res.json(estimate(req.body)));
app.post("/api/scenarios", async (req, res) => {
  validate(req.body);
  const id = randomUUID();
  const doc = new Scenario({ ...req.body, _id: id });
  if (cloud) await doc.save();
  else local.set(id, doc);
  res.status(201).json({ id });
});
app.get("/api/scenarios/:id", async (req, res) => {
  const doc = cloud
    ? await Scenario.findById(req.params.id)
    : local.get(req.params.id);
  if (!doc) return res.status(404).json({ error: "Scenario not found." });
  res.json(doc);
});
app.use((err, req, res, next) =>
  res
    .status(
      err instanceof mongoose.Error || err.name.includes("Mongo") ? 503 : 400,
    )
    .json({
      error:
        err.name === "Error" ? err.message : "Could not process this request.",
    }),
);
app.listen(process.env.PORT || 4000);
