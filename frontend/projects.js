
const projectForm = document.getElementById("projectForm");
const projectsList = document.getElementById("projectsList");
const message = document.getElementById("message");

// DISPLAY MESSAGE
function showMessage(text, color) {
    message.textContent = text;
    message.style.color = color;
}

// HANDLE SERVER RESPONSE
async function handleResponse(response) {
    const responseText = await response.text();

    let data;

    try {
        data = JSON.parse(responseText);
    } catch (error) {
        console.error("Invalid JSON response:", responseText);

        throw new Error(
            `Server error (${response.status}): ${responseText}`
        );
    }

    if (!response.ok) {
        console.error("Request failed:", response.status, data);

        if (response.status === 401) {
            window.location.href = "admin.html";
        }

        throw new Error(
            data.message || `Request failed (${response.status})`
        );
    }

    return data;
}

// LOAD PROJECTS
async function loadProjects() {
    try {
        const response = await fetch("/api/admin/projects", {
            method: "GET",
            credentials: "include"
        });

        const data = await handleResponse(response);

        if (data.success) {
            displayProjects(data.projects);
        } else {
            projectsList.textContent =
                data.message || "Unable to load projects.";
        }

    } catch (error) {
        console.error("Loading projects error:", error);

        projectsList.textContent = error.message;
    }
}

// DISPLAY PROJECTS
function displayProjects(projects) {
    projectsList.innerHTML = "";

    if (!projects || projects.length === 0) {
        projectsList.textContent = "No projects added yet.";
        return;
    }

    projects.forEach(function (project) {
        const card = document.createElement("div");
        card.className = "project-card";

        const title = document.createElement("h3");
        title.textContent = project.title;

        const description = document.createElement("p");
        description.textContent = project.description;

        const technologies = document.createElement("p");
        technologies.textContent =
            "Technologies: " +
            (project.technologies || []).join(", ");

        card.appendChild(title);
        card.appendChild(description);
        card.appendChild(technologies);

        // GITHUB LINK
        if (project.githubLink) {
            const github = document.createElement("a");

            github.href = project.githubLink;
            github.textContent = "GitHub";
            github.target = "_blank";
            github.rel = "noopener noreferrer";

            card.appendChild(github);
        }

        // LIVE PROJECT LINK
        if (project.liveLink) {
            const live = document.createElement("a");

            live.href = project.liveLink;
            live.textContent = "Live Demo";
            live.target = "_blank";
            live.rel = "noopener noreferrer";

            card.appendChild(live);
        }

        // PROJECT IMAGE
        if (project.image) {
            const image = document.createElement("img");

            image.src = project.image;
            image.alt = project.title;
            image.style.maxWidth = "200px";

            card.appendChild(image);
        }

        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete Project";

        deleteButton.addEventListener("click", function () {
            deleteProject(project._id);
        });

        card.appendChild(deleteButton);

        projectsList.appendChild(card);
    });
}

// ADD PROJECT
projectForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();

    const description = document
        .getElementById("description")
        .value.trim();

    const technologies = document
        .getElementById("technologies")
        .value
        .split(",")
        .map(function (technology) {
            return technology.trim();
        })
        .filter(function (technology) {
            return technology !== "";
        });

    const githubLink = document
        .getElementById("githubLink")
        .value.trim();

    const liveLink = document
        .getElementById("liveLink")
        .value.trim();

    const image = document
        .getElementById("image")
        .value.trim();

    showMessage("Adding project...", "blue");

    try {
        const response = await fetch("/api/admin/projects", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                title,
                description,
                technologies,
                githubLink,
                liveLink,
                image
            })
        });

        const data = await handleResponse(response);

        if (data.success) {
            showMessage(
                "Project added successfully!",
                "green"
            );

            projectForm.reset();

            await loadProjects();

        } else {
            showMessage(
                data.message || "Unable to add project.",
                "red"
            );
        }

    } catch (error) {
        console.error("Adding project error:", error);

        showMessage(error.message, "red");
    }
});

// DELETE PROJECT
async function deleteProject(projectId) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this project?"
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const response = await fetch(
            "/api/admin/projects/" + projectId,
            {
                method: "DELETE",
                credentials: "include"
            }
        );

        const data = await handleResponse(response);

        if (data.success) {
            showMessage(
                "Project deleted successfully!",
                "green"
            );

            await loadProjects();

        } else {
            showMessage(
                data.message || "Unable to delete project.",
                "red"
            );
        }

    } catch (error) {
        console.error("Deleting project error:", error);

        showMessage(error.message, "red");
    }
}

// LOAD PROJECTS WHEN PAGE OPENS
loadProjects();
