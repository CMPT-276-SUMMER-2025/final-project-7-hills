require("dotenv").config({ path: "../../.env" });

const express = require("express");
const cors = require("cors");
const visionRoutes = require("./api/vision");

const app = express();

// Middleware
app.use(cors());
// Increase payload limits for JSON and URL-encoded bodies
app.use(express.json({ limit: '50mb' })); // Allows JSON body up to 50MB
app.use(express.urlencoded({ limit: '50mb', extended: true })); // Allows URL-encoded body up to 50MB

// For handling multipart/form-data (like image uploads with multer),
// multer itself handles the file size limit, but the express body parsers
// still need to be able to handle the general request size.
// The 'limit' option in multer can also be set if needed for more granular control.

// Central route for outfit processing
app.use("/api/vision", visionRoutes);

// Start the server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
