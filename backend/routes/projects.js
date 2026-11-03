
const express = require("express");
const Project = require("../models/Project");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

// GET ALL PROJECTS
router.get("/", authMiddleware, async (req, res) => {
    try {
        const projects = await Project.find().sort({
            createdAt: -1
        });

        res.json({
            success: true,
            projects: projects
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch projects."
        });
    }
});

// ADD PROJECT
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
                success: false,
                message: "Title and description are required."
            });
        }

        const project = await Project.create({
            title,
            description,
            technologies: technologies || [],
            githubLink: githubLink || "",
            liveLink: liveLink || "",
            image: image || ""
        });

        res.status(201).json({
            success: true,
            message: "Project added successfully!",
            project: project
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add project."
        });
    }
});

// UPDATE PROJECT
router.put("/:id", authMiddleware, async (req, res) => {
    try {
        const project = await Project.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.json({
            success: true,
            message: "Project updated successfully!",
            project: project
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update project."
        });
    }
});

// DELETE PROJECT
router.delete("/:id", authMiddleware, async (req, res) => {
    try {
        const project = await Project.findByIdAndDelete(
            req.params.id
        );

        if (!project) {
            return res.status(404).json({
                success: false,
                message: "Project not found."
            });
        }

        res.json({
            success: true,
            message: "Project deleted successfully!"
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete project."
        });
    }
});

module.exports = router;