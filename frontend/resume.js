
const resumeForm = document.getElementById("resumeForm");
const message = document.getElementById("message");
const viewResume = document.getElementById("viewResume");
const deleteResume = document.getElementById("deleteResume");

async function loadResume() {
    try {
        const response = await fetch("/api/resume", {
            credentials: "include"
        });

        if (!response.ok) {
            throw new Error("Unable to load resume");
        }

        const data = await response.json();

        if (data.exists) {
            viewResume.style.display = "inline-block";
            deleteResume.style.display = "inline-block";
            viewResume.href = "/api/resume/view";
            message.textContent = "Current resume: " + data.filename;
        } else {
            viewResume.style.display = "none";
            deleteResume.style.display = "none";
            message.textContent = "No resume uploaded yet.";
        }

    } catch (error) {
        message.textContent = error.message;
    }
}

resumeForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const file = document.getElementById("resumeFile").files[0];

    if (!file || file.type !== "application/pdf") {
        message.textContent = "Please select a PDF file.";
        return;
    }

    const formData = new FormData();
    formData.append("resume", file);

    try {
        const response = await fetch("/api/resume", {
            method: "POST",
            credentials: "include",
            body: formData
        });

        const data = await response.json();
        message.textContent = data.message;

        if (response.ok) {
            resumeForm.reset();
            loadResume();
        }

    } catch (error) {
        message.textContent = "Server connection failed.";
    }
});

deleteResume.addEventListener("click", async () => {
    if (!confirm("Are you sure you want to delete your resume?")) {
        return;
    }

    try {
        const response = await fetch("/api/resume", {
            method: "DELETE",
            credentials: "include"
        });

        const data = await response.json();
        message.textContent = data.message;

        if (response.ok) {
            loadResume();
        }

    } catch (error) {
        message.textContent = "Unable to delete resume.";
    }
});

loadResume();
