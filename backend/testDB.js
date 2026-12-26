const db = require("./db");

async function testConnection() {
    try {
        const connection = await db.getConnection();

        console.log("MySQL Connected Successfully!");

        const [rows] = await connection.query(
            "SELECT DATABASE() AS database_name"
        );

        console.log(rows);

        connection.release();
        await db.end();

    } catch (error) {
        console.log("MySQL Connection Error:", error.message);
    }
}

testConnection();