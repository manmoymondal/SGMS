
import express from "express";
import cors from "cors";
import courseRoutes from "./routes/course.routes.js";

const app = express();

const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("SGMS Backend is running!");
});

// API routes
app.use("/api/courses", courseRoutes);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
