require("dotenv").config({ path: ".env" }); // Load environment variables from .env, specifying the path

const express = require("express");
const cors = require("cors");

const processOutfitRoutes = require("./api/process-outfit"); 

const app = express();

// Middleware
app.use(cors());
// Ensure payload limits are set for large image uploads
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// API route
app.use("/api/process-outfit", processOutfitRoutes);

app.get("/", (req, res) => {
  res.send("✅ FitPalette API is live!");
});

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
