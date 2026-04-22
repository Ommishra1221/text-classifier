require("dotenv").config();
const express = require("express");
const classifyRoutes = require("./src/routes/classify");

const app = express();
app.use(express.json());

app.use("/api", classifyRoutes);

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: "Internal server error" });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));