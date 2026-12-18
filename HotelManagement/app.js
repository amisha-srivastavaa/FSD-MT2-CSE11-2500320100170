
const express = require("express");

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Import routes
const roomRoutes = require("./routes/roomroutes");
const customerRoutes = require("./routes/customerRoutes");
const bookingRoutes = require("./routes/bookingRoutes");

// Register modules
app.use("/api/rooms", roomRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/bookings", bookingRoutes);

// Home route
app.get("/", (req, res) => {
    res.status(200).json({
        message: "Hotel Management API is running",
        modules: [
            "Room Management",
            "Customer Management",
            "Booking Management"
        ]
    });
});

// Handle invalid routes
app.use((req, res) => {
    res.status(404).json({
        message: "API endpoint not found"
    });
});

// Global error handler
app.use((err, req, res, next) => {
    res.status(err.status || 500).json({
        message: err.message || "Internal Server Error"
    });
});

module.exports = app;
