
const express = require("express");
const router = express.Router();

const mongoose = require("mongoose");
const Booking = require("../models/booking");
const Customer = require("../models/customer");
const Room = require("../models/Room");

const STATUSES = [
    "Pending",
    "Confirmed",
    "Cancelled",
    "Completed"
];


// POST - Create Booking
router.post("/", async (req, res) => {
    try {
        const {
            customerId,
            roomId,
            checkInDate,
            checkOutDate,
            numberOfGuest,
            bookingStatus
        } = req.body;

        // Validate IDs
        if (
            !mongoose.Types.ObjectId.isValid(customerId) ||
            !mongoose.Types.ObjectId.isValid(roomId)
        ) {
            return res.status(400).json({
                message: "Invalid customer ID or room ID"
            });
        }

        // Check customer
        const customer = await Customer.findById(customerId);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        // Check room
        const room = await Room.findById(roomId);

        if (!room) {
            return res.status(404).json({
                message: "Room not found"
            });
        }

        if (room.status === "Maintenance") {
            return res.status(400).json({
                message: "Room is under maintenance"
            });
        }

        // Validate guests
        if (
            !Number.isInteger(numberOfGuest) ||
            numberOfGuest < 1 ||
            numberOfGuest > room.capacity
        ) {
            return res.status(400).json({
                message: "Invalid guest count or room capacity exceeded"
            });
        }

        // Validate dates
        const start = new Date(checkInDate);
        const end = new Date(checkOutDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (
            !checkInDate ||
            !checkOutDate ||
            isNaN(start.getTime()) ||
            isNaN(end.getTime()) ||
            start < today ||
            end <= start
        ) {
            return res.status(400).json({
                message: "Invalid check-in or check-out dates"
            });
        }

        // Check overlapping bookings
        const status = bookingStatus || "Pending";

        if (!STATUSES.includes(status)) {
            return res.status(400).json({
                message: "Invalid booking status"
            });
        }

        if (status !== "Cancelled") {
            const existingBooking = await Booking.findOne({
                roomId,
                bookingStatus: { $ne: "Cancelled" },
                checkInDate: { $lt: end },
                checkOutDate: { $gt: start }
            });

            if (existingBooking) {
                return res.status(400).json({
                    message: "Room is already booked for these dates"
                });
            }
        }

        // Calculate total amount
        const millisecondsPerDay = 24 * 60 * 60 * 1000;
        const nights = Math.ceil(
            (end - start) / millisecondsPerDay
        );

        const totalAmount = nights * room.pricePerNight;

        const booking = await Booking.create({
            customerId,
            roomId,
            checkInDate: start,
            checkOutDate: end,
            numberOfGuest,
            totalAmount,
            bookingStatus: status
        });

        res.status(201).json({
            message: "Booking created successfully",
            data: await Booking.findById(booking._id)
                .populate("customerId", "customerName email")
                .populate("roomId", "roomNo type pricePerNight")
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// GET - Get All Bookings
router.get("/", async (req, res) => {
    try {
        const bookings = await Booking.find()
            .populate("customerId", "customerName email")
            .populate("roomId", "roomNo type pricePerNight");

        res.status(200).json(bookings);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// GET - Get Booking By ID
router.get("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findById(req.params.id)
            .populate("customerId", "customerName email")
            .populate("roomId", "roomNo type pricePerNight");

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json(booking);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// PUT - Update Booking
router.put("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        // Use old values when fields are not supplied
        const customerId = req.body.customerId || booking.customerId;
        const roomId = req.body.roomId || booking.roomId;
        const checkInDate = new Date(
            req.body.checkInDate || booking.checkInDate
        );
        const checkOutDate = new Date(
            req.body.checkOutDate || booking.checkOutDate
        );
        const numberOfGuest =
            req.body.numberOfGuest ?? booking.numberOfGuest;
        const bookingStatus =
            req.body.bookingStatus || booking.bookingStatus;

        if (
            !mongoose.Types.ObjectId.isValid(customerId) ||
            !mongoose.Types.ObjectId.isValid(roomId)
        ) {
            return res.status(400).json({
                message: "Invalid customer ID or room ID"
            });
        }

        if (!STATUSES.includes(bookingStatus)) {
            return res.status(400).json({
                message: "Invalid booking status"
            });
        }

        const customer = await Customer.findById(customerId);
        const room = await Room.findById(roomId);

        if (!customer || !room) {
            return res.status(404).json({
                message: "Customer or room not found"
            });
        }

        if (
            !Number.isInteger(numberOfGuest) ||
            numberOfGuest < 1 ||
            numberOfGuest > room.capacity
        ) {
            return res.status(400).json({
                message: "Invalid guest count or capacity exceeded"
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (
            isNaN(checkInDate.getTime()) ||
            isNaN(checkOutDate.getTime()) ||
            checkInDate < today ||
            checkOutDate <= checkInDate
        ) {
            return res.status(400).json({
                message: "Invalid booking dates"
            });
        }

        if (
            room.status === "Maintenance" &&
            bookingStatus !== "Cancelled"
        ) {
            return res.status(400).json({
                message: "Room is under maintenance"
            });
        }

        // Check conflicts, excluding this booking
        if (bookingStatus !== "Cancelled") {
            const conflict = await Booking.findOne({
                _id: { $ne: booking._id },
                roomId,
                bookingStatus: { $ne: "Cancelled" },
                checkInDate: { $lt: checkOutDate },
                checkOutDate: { $gt: checkInDate }
            });

            if (conflict) {
                return res.status(400).json({
                    message: "Room is already booked for these dates"
                });
            }
        }

        const nights = Math.ceil(
            (checkOutDate - checkInDate) / (24 * 60 * 60 * 1000)
        );

        booking.customerId = customerId;
        booking.roomId = roomId;
        booking.checkInDate = checkInDate;
        booking.checkOutDate = checkOutDate;
        booking.numberOfGuest = numberOfGuest;
        booking.totalAmount = nights * room.pricePerNight;
        booking.bookingStatus = bookingStatus;

        await booking.save();

        res.status(200).json({
            message: "Booking updated successfully",
            data: booking
        });

    } catch (error) {
        res.status(400).json({
            message: error.message
        });
    }
});


// DELETE - Delete Booking
router.delete("/:id", async (req, res) => {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid booking ID"
            });
        }

        const booking = await Booking.findByIdAndDelete(req.params.id);

        if (!booking) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json({
            message: "Booking deleted successfully"
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

module.exports = router;
