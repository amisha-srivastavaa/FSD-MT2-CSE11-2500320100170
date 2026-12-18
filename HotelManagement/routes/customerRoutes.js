
const express = require("express");
const router = express.Router();

const Customer = require("../models/customer");

// POST - Create Customer
router.post("/", async (req, res) => {
    try {
        const customer = await Customer.create(req.body);

        res.status(201).json({
            message: "Customer created successfully",
            data: customer
        });

    } catch (error) {
        res.status(400).json({
            message: error.code === 11000
                ? "Email already exists"
                : error.message
        });
    }
});


// GET - Get All Customers
router.get("/", async (req, res) => {
    try {
        const customers = await Customer.find();

        res.status(200).json(customers);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});


// GET - Get Customer By ID
router.get("/:id", async (req, res) => {
    try {
        const customer = await Customer.findById(req.params.id);

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json(customer);

    } catch (error) {
        res.status(400).json({
            message: "Invalid customer ID"
        });
    }
});


// DELETE - Delete Customer
router.delete("/:id", async (req, res) => {
    try {
        const customer = await Customer.findByIdAndDelete(
            req.params.id
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Invalid customer ID"
        });
    }
});


// PUT - Update Customer
router.put("/:id", async (req, res) => {
    try {
        const customer = await Customer.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!customer) {
            return res.status(404).json({
                message: "Customer not found"
            });
        }

        res.status(200).json({
            message: "Customer updated successfully",
            data: customer
        });

    } catch (error) {
        res.status(400).json({
            message: error.code === 11000
                ? "Email already exists"
                : error.message
        });
    }
});

module.exports = router;
