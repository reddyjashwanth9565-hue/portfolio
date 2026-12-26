
const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

// Resume upload folder
const uploadDir = path.join(__dirname, "../uploads");

fs.mkdirSync(uploadDir, { recursive: true });

// Configure file storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        cb(null, crypto.randomUUID() + ".pdf");
    }
});

// Configure PDF upload
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) => {
        if (
            file.mimetype === "application/pdf" &&
            path.extname(file.originalname).toLowerCase() === ".pdf"
        ) {
            cb(null, true);
        } else {
            cb(new Error("Only PDF files are allowed"));
        }
    }
});

// UPLOAD OR REPLACE RESUME (Admin only)
router.post("/", authMiddleware, (req, res, next) => {
    upload.single("resume")(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                message: err.message
            });
        }
        next();
    });
}, async (req, res) => {
    let newFilePath;

    try {
        if (!req.file) {
            return res.status(400).json({
                message: "Please select a PDF file"
            });
        }

        newFilePath = req.file.path;

        // Check PDF signature
        const buffer = fs.readFileSync(newFilePath);

        if (buffer.subarray(0, 5).toString() !== "%PDF-") {
            fs.unlinkSync(newFilePath);

            return res.status(400).json({
                message: "Invalid PDF file"
            });
        }

        // Get old resume
        const [oldRows] = await db.query(
            "SELECT filepath FROM resumes WHERE id = 1"
        );

        // Save new resume
        await db.query(
            `INSERT INTO resumes (id, filename, filepath)
             VALUES (1, ?, ?)
             ON DUPLICATE KEY UPDATE
             filename = VALUES(filename),
             filepath = VALUES(filepath),
             uploaded_at = CURRENT_TIMESTAMP`,
            [req.file.originalname, newFilePath]
        );

        // Delete old file after successful update
        if (
            oldRows.length > 0 &&
            oldRows[0].filepath !== newFilePath &&
            fs.existsSync(oldRows[0].filepath)
        ) {
            fs.unlinkSync(oldRows[0].filepath);
        }

        res.json({
            message: "Resume uploaded successfully!"
        });

    } catch (error) {
        if (newFilePath && fs.existsSync(newFilePath)) {
            fs.unlinkSync(newFilePath);
        }

        console.error("Resume upload error:", error);

        res.status(500).json({
            message: "Resume upload failed"
        });
    }
});

// GET RESUME INFORMATION (Public)
router.get("/", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT filename, uploaded_at FROM resumes WHERE id = 1"
        );

        if (!rows.length) {
            return res.json({
                exists: false
            });
        }

        res.json({
            exists: true,
            filename: rows[0].filename,
            uploadedAt: rows[0].uploaded_at
        });

    } catch (error) {
        console.error("Resume information error:", error);

        res.status(500).json({
            message: "Unable to get resume"
        });
    }
});

// VIEW OR DOWNLOAD RESUME (Public)
router.get("/view", async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT filename, filepath FROM resumes WHERE id = 1"
        );

        if (
            !rows.length ||
            !fs.existsSync(rows[0].filepath)
        ) {
            return res.status(404).json({
                message: "Resume not found"
            });
        }

        const filePath = path.resolve(rows[0].filepath);

        if (req.query.download === "1") {
            return res.download(filePath, rows[0].filename);
        }

        res.type("application/pdf");
        res.sendFile(filePath);

    } catch (error) {
        console.error("Resume viewing error:", error);

        res.status(500).json({
            message: "Unable to open resume"
        });
    }
});

// DELETE RESUME (Admin only)
router.delete("/", authMiddleware, async (req, res) => {
    try {
        const [rows] = await db.query(
            "SELECT filepath FROM resumes WHERE id = 1"
        );

        if (!rows.length) {
            return res.status(404).json({
                message: "No resume found"
            });
        }

        await db.query(
            "DELETE FROM resumes WHERE id = 1"
        );

        if (fs.existsSync(rows[0].filepath)) {
            fs.unlinkSync(rows[0].filepath);
        }

        res.json({
            message: "Resume deleted successfully!"
        });

    } catch (error) {
        console.error("Resume deletion error:", error);

        res.status(500).json({
            message: "Resume deletion failed"
        });
    }
});

module.exports = router;
