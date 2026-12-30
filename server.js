require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");
const { randomUUID } = require("crypto");

const Event = require("./models/event");
const Registration = require("./models/registration");

const app = express();

// MIDDLEWARE
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// SERVE WEBSITE
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

// BACKEND TEST
app.get("/api/health", (req, res) => {
    res.json({
        status: "success",
        message: "EventSphere Backend is Running!"
    });
});

// GET ALL EVENTS
app.get("/api/events", async (req, res) => {
    try {
        const events = await Event.find().sort({ createdAt: -1 });
        res.json(events);
    } catch (error) {
        console.error("GET EVENTS ERROR:", error);
        res.status(500).json({ message: error.message });
    }
});

// CREATE EVENT
app.post("/api/events", async (req, res) => {
    try {
        const {
            title,
            description,
            date,
            venue,
            capacity,
            organizer
        } = req.body;

        if (!title || !date || !venue ||
            capacity == null ||
            !Number.isFinite(Number(capacity)) ||
            Number(capacity) <= 0) {
            return res.status(400).json({
                message: "Please provide valid event details"
            });
        }

        const event = await Event.create({
            title: title.trim(),
            description: description || "",
            date,
            venue: venue.trim(),
            capacity: Number(capacity),
            organizer: organizer || ""
        });

        res.status(201).json({
            message: "Event created successfully",
            event
        });

    } catch (error) {
        console.error("CREATE EVENT ERROR:", error);
        res.status(400).json({ message: error.message });
    }
});

// GET SINGLE EVENT
app.get("/api/events/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await Event.findById(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        res.json(event);

    } catch (error) {
        console.error("GET SINGLE EVENT ERROR:", error);
        res.status(500).json({ message: error.message });
    }
});

// EDIT / UPDATE EVENT
app.put("/api/events/:id", async (req, res) => {
    try {
        console.log("UPDATE EVENT ID:", req.params.id);
        console.log("UPDATE EVENT DATA:", req.body);

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const {
            title,
            description,
            date,
            venue,
            capacity,
            organizer
        } = req.body;

        if (!title || !date || !venue ||
            capacity == null ||
            !Number.isFinite(Number(capacity)) ||
            Number(capacity) <= 0) {
            return res.status(400).json({
                message: "Please provide valid event details"
            });
        }

        const updatedEvent = await Event.findByIdAndUpdate(
            req.params.id,
            {
                title: title.trim(),
                description: description || "",
                date,
                venue: venue.trim(),
                capacity: Number(capacity),
                organizer: organizer || ""
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedEvent) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        console.log("EVENT UPDATED:", updatedEvent._id);

        res.json({
            message: "Event updated successfully!",
            event: updatedEvent
        });

    } catch (error) {
        console.error("UPDATE EVENT ERROR:", error);

        res.status(400).json({
            message: error.message
        });
    }
});

// DELETE EVENT
app.delete("/api/events/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const event = await Event.findByIdAndDelete(req.params.id);

        if (!event) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        await Registration.deleteMany({
            event: req.params.id
        });

        res.json({
            message: "Event and its registrations deleted"
        });

    } catch (error) {
        console.error("DELETE EVENT ERROR:", error);
        res.status(500).json({ message: error.message });
    }
});

// REGISTER PARTICIPANT
app.post("/api/registrations", async (req, res) => {
    try {
        const { name, email, phone, event } = req.body;

        if (!name || !email || !phone || !event) {
            return res.status(400).json({
                message: "Please provide all required details"
            });
        }

        if (!mongoose.isValidObjectId(event)) {
            return res.status(400).json({
                message: "Invalid event ID"
            });
        }

        const existingEvent = await Event.findById(event);

        if (!existingEvent) {
            return res.status(404).json({
                message: "Event not found"
            });
        }

        const existingRegistration = await Registration.findOne({
            email: email.trim().toLowerCase(),
            event
        });

        if (existingRegistration) {
            return res.status(409).json({
                message: "Already registered for this event"
            });
        }

        const registration = await Registration.create({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            phone,
            event,
            registrationId: randomUUID()
        });

        res.status(201).json({
            message: "Registration successful",
            registration
        });

    } catch (error) {
        console.error("REGISTRATION ERROR:", error);
        res.status(400).json({ message: error.message });
    }
});

// GET ALL REGISTRATIONS
app.get("/api/registrations", async (req, res) => {
    try {
        const registrations = await Registration.find()
            .populate("event");

        res.json(registrations);

    } catch (error) {
        console.error("GET REGISTRATIONS ERROR:", error);
        res.status(500).json({ message: error.message });
    }
});

// GET SINGLE REGISTRATION
app.get("/api/registrations/:id", async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                message: "Invalid registration ID"
            });
        }

        const registration = await Registration.findById(
            req.params.id
        ).populate("event");

        if (!registration) {
            return res.status(404).json({
                message: "Registration not found"
            });
        }

        res.json(registration);

    } catch (error) {
        console.error("GET REGISTRATION ERROR:", error);
        res.status(500).json({ message: error.message });
    }
});

// ATTENDANCE CHECK-IN
app.post("/api/checkin", async (req, res) => {
    try {
        const { registrationId } = req.body;

        if (!registrationId) {
            return res.status(400).json({
                message: "Registration ID is required"
            });
        }

        const registration = await Registration.findOne({
            registrationId
        });

        if (!registration) {
            return res.status(404).json({
                message: "Registration not found"
            });
        }

        if (registration.checkedIn) {
            return res.status(400).json({
                message: "Attendance already marked"
            });
        }

        registration.checkedIn = true;
        registration.checkedInAt = new Date();

        await registration.save();

        res.json({
            message: "Attendance marked successfully!",
            registration
        });

    } catch (error) {
        console.error("CHECK-IN ERROR:", error);
        res.status(500).json({ message: error.message });
    }
});

// START SERVER
const PORT = process.env.PORT || 5000;

mongoose.connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully");

        app.listen(PORT, () => {
            console.log(
                `EventSphere running at http://localhost:${PORT}`
            );
        });
    })
    .catch(error => {
        console.error(
            "Database Connection Error:",
            error.message
        );
    });