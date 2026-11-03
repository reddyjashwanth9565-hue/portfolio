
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
