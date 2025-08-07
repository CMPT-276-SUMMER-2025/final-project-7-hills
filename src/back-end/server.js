if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const cors = require("cors");
const path = require("path");

const processOutfitRoutes = require("./api/process-outfit");

const app = express();

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// ✅ Serve static frontend files
app.use(express.static(path.join(__dirname, "../front-end")));

// ✅ Root route serves index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../front-end/index.html"));
});

app.use("/assets", express.static(path.join(__dirname, "../../assets")));


// ✅ API route
app.use("/api/process-outfit", processOutfitRoutes);

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
