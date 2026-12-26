
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("../db");

const router = express.Router();

// ADMIN LOGIN
router.post("/login", async (req, res) => {
    try {
        const { username, password } = req.body;

        if (!username || !password) {
            return res.status(400).json({
                success: false,
                message: "Username and password are required."
            });
        }

        // Find admin in MySQL
        const [admins] = await db.execute(
            "SELECT * FROM admins WHERE username = ?",
            [username]
        );

        if (admins.length === 0) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });
        }

        const admin = admins[0];

        // Compare password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid username or password."
            });
        }

        // Generate JWT
        const token = jwt.sign(
            { adminId: admin.id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.cookie("adminToken", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60 * 1000
        });

        res.json({
            success: true,
            message: "Login successful."
        });

    } catch (error) {
        console.error("Login error:", error.message);

        res.status(500).json({
            success: false,
            message: "Server error."
        });
    }
});

// ADMIN LOGOUT
router.post("/logout", (req, res) => {

    res.clearCookie("adminToken", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict"
    });

    res.json({
        success: true,
        message: "Logged out successfully."
    });
});

// CHECK ADMIN AUTHENTICATION
router.get("/check", (req, res) => {

    const token = req.cookies.adminToken;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Not authenticated."
        });
    }

    try {
        jwt.verify(token, process.env.JWT_SECRET);

        res.json({
            success: true,
            message: "Authenticated."
        });

    } catch (error) {
        res.status(401).json({
            success: false,
            message: "Invalid token."
        });
    }
});

module.exports = router;
