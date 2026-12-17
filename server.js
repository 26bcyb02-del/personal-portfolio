
const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Connect to SQLite database
const db = new sqlite3.Database("./portfolio.db", (err) => {
    if (err) {
        console.error("Database connection failed:", err.message);
    } else {
        console.log("Connected to SQLite database.");
    }
});

// Create contact messages table
db.run(`
    CREATE TABLE IF NOT EXISTS messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
`);

// Test route
app.get("/api/status", (req, res) => {
    res.json({
        message: "Portfolio backend is running!"
    });
});


// Receive and save contact messages
app.post("/api/messages", (req, res) => {
    const { name, email, message } = req.body;

    if (!name || !email || !message) {
        return res.status(400).json({
            error: "Please fill in all fields."
        });
    }

    const sql = `
        INSERT INTO messages (name, email, message)
        VALUES (?, ?, ?)
    `;

    db.run(sql, [name.trim(), email.trim(), message.trim()], function(err) {
        if (err) {
            console.error("Message save error:", err.message);

            return res.status(500).json({
                error: "Could not save your message."
            });
        }

        res.status(201).json({
            success: true,
            message: "Your message has been saved!",
            id: this.lastID
        });
    });
});
// Start server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});