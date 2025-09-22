const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Path to events file
const eventsFile = path.join(__dirname, "data", "events.json");

// Ensure events.json exists
if (!fs.existsSync(eventsFile)) {
  fs.writeFileSync(eventsFile, "[]");
}

// POST /api/events
app.post("/api/events", (req, res) => {
  try {
    const { title, description, date, location, maxAttendees } = req.body;

    if (!title || !date || !location || !maxAttendees) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (isNaN(maxAttendees) || maxAttendees <= 0) {
      return res.status(400).json({ error: "maxAttendees must be a positive integer" });
    }

    const events = JSON.parse(fs.readFileSync(eventsFile));

    const newEvent = {
      eventId: "EVT-" + Date.now(),
      title,
      description: description || "",
      date,
      location,
      maxAttendees,
      currentAttendees: 0,
      status: "upcoming"
    };

    events.push(newEvent);

    fs.writeFileSync(eventsFile, JSON.stringify(events, null, 2));

    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ error: "Failed to create event" });
  }
});

// GET /api/events
app.get("/api/events", (req, res) => {
  try {
    if (!fs.existsSync(eventsFile)) {
      return res.status(500).json({ error: "Events file missing" });
    }

    const events = JSON.parse(fs.readFileSync(eventsFile));
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: "Failed to load events" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
