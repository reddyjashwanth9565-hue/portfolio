
const db = require("./db");
const bcrypt = require("bcryptjs");
const readline = require("readline");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

async function createAdmin() {
    try {
        rl.question("Enter admin username: ", async (username) => {
            rl.question("Enter admin password: ", async (password) => {
                try {
                    if (!username || !password) {
                        console.log("Username and password required.");
                        return;
                    }

                    const hashedPassword = await bcrypt.hash(password, 10);

                    await db.execute(
                        "INSERT INTO admins (username, password) VALUES (?, ?)",
                        [username, hashedPassword]
                    );

                    console.log("Admin created successfully!");

                } catch (error) {
                    console.log("Error:", error.message);
                } finally {
                    rl.close();
                    await db.end();
                }
            });
        });

    } catch (error) {
        console.log(error.message);
        rl.close();
        await db.end();
    }
}

createAdmin();
