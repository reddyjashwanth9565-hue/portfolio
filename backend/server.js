
const projectRoutes = require("./routes/projects");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth");
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Admin API routes
app.use("/api/admin/auth", authRoutes);
app.use("/api/admin/projects", projectRoutes);

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// Contact model
const Contact = mongoose.model("Contact", {
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    }
});

// Test route
app.get("/test", (req, res) => {
    res.send("Backend is working!");
});

// Contact form API
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all fields."
            });
        }

        const newContact = new Contact({
            name,
            email,
            message
        });

        await newContact.save();

        res.status(201).json({
            success: true,
            message: "Message sent successfully!"
        });

    } catch (error) {
        console.error("Contact error:", error.message);

        res.status(500).json({
            success: false,
            message: "Unable to save message."
        });
    }
});

// Connect to MongoDB
if (process.env.MONGODB_URI) {
    mongoose.connect(process.env.MONGODB_URI)
        .then(() => {
            console.log("MongoDB Connected Successfully");
        })
        .catch((error) => {
            console.error(
                "MongoDB Connection Error:",
                error.message
            );
        });
} else {
    console.error("MONGODB_URI missing in environment variables");
}

// Start server
app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});
