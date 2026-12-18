require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient } = require("mongodb");

const app = express();
const PORT = process.env.PORT || 3000;

// MongoDB configuration
const MONGODB_URI =
    process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";

const DATABASE_NAME = process.env.MONGODB_DB || "portfolioDB";

const client = new MongoClient(MONGODB_URI);
let messagesCollection;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Test route
app.get("/api/status", (req, res) => {
    res.json({
        message: "Portfolio backend is running!",
        database: messagesCollection ? "Connected" : "Disconnected"
    });
});

// Receive and save contact messages
app.post("/api/messages", async (req, res) => {
    const { name, email, message } = req.body;

    if (
        typeof name !== "string" ||
        typeof email !== "string" ||
        typeof message !== "string" ||
        !name.trim() ||
        !email.trim() ||
        !message.trim()
    ) {
        return res.status(400).json({
            error: "Please fill in all fields."
        });
    }

    try {
        const result = await messagesCollection.insertOne({
            name: name.trim(),
            email: email.trim(),
            message: message.trim(),
            created_at: new Date()
        });

        res.status(201).json({
            success: true,
            message: "Your message has been saved!",
            id: result.insertedId
        });
    } catch (err) {
        console.error("Message save error:", err);

        res.status(500).json({
            error: "Could not save your message."
        });
    }
});

// Connect to MongoDB and start server
async function startServer() {
    try {
        await client.connect();

        const db = client.db(DATABASE_NAME);
        messagesCollection = db.collection("messages");

        console.log("Connected to MongoDB database:", DATABASE_NAME);

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (err) {
        console.error("MongoDB connection failed:", err);
        process.exit(1);
    }
}

startServer();
