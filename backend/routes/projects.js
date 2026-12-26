
const express = require("express");
const router = express.Router();
const db = require("../db");
const authMiddleware = require("../middleware/authMiddleware");

// GET - Display all projects
// GET - Display all projects (Public)
router.get("/", async (req, res) => {
    try {
        const [projects] = await db.query(
            "SELECT * FROM projects ORDER BY id DESC"
        );

        res.json(projects);

    } catch (error) {
        console.error("Loading projects error:", error);

        res.status(500).json({
            message: "Failed to load projects"
        });
    }
});

// POST - Add a new project
router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            title,
            description,
            technologies,
            githubLink,
            liveLink,
            image
        } = req.body;

        if (!title || !description) {
            return res.status(400).json({
                message: "Title and description are required"
            });
        }

        const tech = Array.isArray(technologies)
            ? technologies.join(",")
            : technologies || "";

        const [result] = await db.query(
            `INSERT INTO projects
            (title, description, technologies, githubLink, liveLink, image)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                title,
                description,
                tech,
                githubLink || "",
                liveLink || "",
                image || ""
            ]
        );

        res.status(201).json({
            message: "Project added successfully",
            projectId: result.insertId
        });

    } catch (error) {
        console.error("Adding project error:", error);
        res.status(500).json({ message: "Failed to add project" });
    }
});

// PUT - Update a project
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const {
            title,
            description,
            technologies,
            githubLink,
            liveLink,
            image
        } = req.body;

        const tech = Array.isArray(technologies)
            ? technologies.join(",")
            : technologies || "";

        const [result] = await db.query(
            `UPDATE projects SET
            title = ?,
            description = ?,
            technologies = ?,
            githubLink = ?,
            liveLink = ?,
            image = ?
            WHERE id = ?`,
            [
                title,
                description,
                tech,
                githubLink || "",
                liveLink || "",
                image || "",
                id
            ]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.json({ message: "Project updated successfully" });

    } catch (error) {
        console.error("Updating project error:", error);
        res.status(500).json({ message: "Failed to update project" });
    }
});

// DELETE - Delete a project
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const { id } = req.params;

        const [result] = await db.query(
            "DELETE FROM projects WHERE id = ?",
            [id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.json({ message: "Project deleted successfully" });

    } catch (error) {
        console.error("Deleting project error:", error);
        res.status(500).json({ message: "Failed to delete project" });
    }
});

module.exports = router;
