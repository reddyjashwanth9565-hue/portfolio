
// CHECK ADMIN LOGIN
async function checkAdminLogin() {
    try {
        const response = await fetch("/api/admin/auth/check", {
            method: "GET",
            credentials: "include"
        });

        if (!response.ok) {
            window.location.href = "admin.html";
        }

    } catch (error) {
        console.error("Authentication error:", error);
        window.location.href = "admin.html";
    }
}

// LOGOUT
const logoutBtn = document.getElementById("logoutBtn");

logoutBtn.addEventListener("click", async function () {
    try {
        const response = await fetch("/api/admin/auth/logout", {
            method: "POST",
            credentials: "include"
        });

        if (response.ok) {
            window.location.href = "admin.html";
        }

    } catch (error) {
        console.error("Logout error:", error);
    }
});

// RUN LOGIN CHECK
checkAdminLogin();
