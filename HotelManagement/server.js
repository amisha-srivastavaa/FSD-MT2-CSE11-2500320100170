
const mongoose = require("mongoose");
require("dotenv").config();

const app = require("./app");

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        if (!process.env.MONGO_URI) {
            throw new Error("MongoDB URI is missing");
        }

        await mongoose.connect(process.env.MONGO_URI);

        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log("Hotel Management API is ready!");
        });

    } catch (error) {
        console.error("Server Error:", error.message);
        process.exit(1);
    }
};

startServer();
