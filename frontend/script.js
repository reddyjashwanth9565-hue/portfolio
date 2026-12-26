
const form = document.getElementById("contactForm");

if (form) {
    form.addEventListener("submit", async function (event) {
        event.preventDefault();

        const status = document.getElementById("status");
        status.textContent = "Sending message...";

        const contactData = {
            name: document.getElementById("name").value,
            email: document.getElementById("email").value,
            message: document.getElementById("message").value
        };

        try {
            const response = await fetch("/api/contact", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(contactData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Message failed");
            }

            status.textContent = "Message sent successfully!";
            form.reset();

        } catch (error) {
            console.error("Submission error:", error);
            status.textContent = "Error: " + error.message;
        }
    });
}
// Load projects from backend
async function loadProjects() {
    const container = document.getElementById("publicProjects");

    if (!container) return;

    try {
        const response = await fetch("/api/admin/projects");
        if (!response.ok) {
            throw new Error("Unable to load projects");
        }

        const projects = await response.json();

        container.innerHTML = "";

        projects.forEach(project => {
            const card = document.createElement("div");
            card.className = "project-card";

          card.innerHTML = `
    <h3>${project.title}</h3>
    <p>${project.description}</p>
    <div class="project-tech">
        ${project.technologies || ""}
    </div>
    <div class="project-links">
        ${project.githubLink ? `<a href="${project.githubLink}" target="_blank" rel="noopener noreferrer">GitHub</a>` : ""}
        ${project.liveLink ? `<a href="${project.liveLink}" target="_blank" rel="noopener noreferrer">Live Demo</a>` : ""}
    </div>
`;

            container.appendChild(card);
        });

    } catch (error) {
        console.error("Projects error:", error);
        container.textContent = "Unable to load projects.";
    }
}

loadProjects();