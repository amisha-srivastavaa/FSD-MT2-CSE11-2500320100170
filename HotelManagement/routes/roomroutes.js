
const express = require("express");
const router = express.Router();
const Room = require("../models/rooms");

// POST - Create Room
router.post("/", async (req, res) => {
    try {
        const room = await Room.create(req.body);

        res.status(201).json({
            message: "Room created successfully",
            data: room
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});


// GET - Get All Rooms
router.get("/", async (req, res) => {
    try {
        const rooms = await Room.find();

        res.status(200).json(rooms);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


// GET - Get Room By ID
router.get("/:id", async (req, res) => {
    try {
        const room = await Room.findById(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json(room);
    } catch (error) {
        res.status(400).json({ error: "Invalid room ID" });
    }
});


// DELETE - Delete Room
router.delete("/:id", async (req, res) => {
    try {
        const room = await Room.findByIdAndDelete(req.params.id);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json({
            message: "Room deleted successfully"
        });
    } catch (error) {
        res.status(400).json({ error: "Invalid room ID" });
    }
});


// PUT - Update Room
router.put("/:id", async (req, res) => {
    try {
        const room = await Room.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        res.status(200).json({
            message: "Room updated successfully",
            data: room
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
