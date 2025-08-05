require("dotenv").config({ path: "../../.env" });

const express = require("express");
const cors = require("cors");
const processOutfitRoutes = require("./api/process-outfit");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Central route for outfit processing
app.use("/api/process-outfit", processOutfitRoutes);

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
