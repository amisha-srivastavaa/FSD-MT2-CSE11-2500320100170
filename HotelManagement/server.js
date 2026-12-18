const express = require("express");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();
const roomRoutes = require("./routes/roomroutes");

// Middleware
app.use(express.json());

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log("MongoDB connection error:", err));

// Routes
app.use("/api/rooms", roomRoutes);

// Default route
app.get("/", (req, res) => {
    res.send("Hotel Room Booking Management System API");
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});