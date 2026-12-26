
const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const dotenv = require("dotenv");

const db = require("./db");
const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projects");
const resumeRoutes = require("./routes/resume");

dotenv.config({ path: path.join(__dirname, ".env") });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Serve frontend
app.use(express.static(path.join(__dirname, "../frontend")));

// Open portfolio directly
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// Admin API routes
app.use("/api/admin/auth", authRoutes);
app.use("/api/admin/projects", projectRoutes);
app.use("/api/resume", resumeRoutes);

// Dashboard - direct access
app.get("/dashboard", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dashboard.html"));
});

// Test route
app.get("/test", (req, res) => {
    res.send("Backend is working!");
});

// Contact form
app.post("/api/contact", async (req, res) => {
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({
                success: false,
                message: "Please fill in all fields."
            });
        }

        await db.execute(
            "INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)",
            [name, email, message]
        );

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

// Start server
async function startServer() {
    try {
        const connection = await db.getConnection();
        console.log("MySQL Connected Successfully!");
        connection.release();

        app.listen(PORT, "0.0.0.0", () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });

    } catch (error) {
        console.error("MySQL Connection Error:", error.message);
    }
}

startServer();
