
const request = require("supertest");
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

const app = require("../app");

const Room = require("../models/Room");
const Customer = require("../models/customer");
const Booking = require("../models/booking");

let mongoServer;

before(async () => {
    mongoServer = await MongoMemoryServer.create();

    await mongoose.connect(mongoServer.getUri());

    // Ensure unique indexes are ready
    await Promise.all([
        Room.init(),
        Customer.init(),
        Booking.init()
    ]);
});

after(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

beforeEach(async () => {
    await Promise.all([
        Room.deleteMany({}),
        Customer.deleteMany({}),
        Booking.deleteMany({})
    ]);
});


// Sample test data
const roomData = {
    roomNo: 101,
    type: "Deluxe",
    pricePerNight: 2500,
    capacity: 3,
    amenities: ["AC", "WiFi", "TV"],
    status: "Available"
};

const customerData = {
    customerName: "Rahul Sharma",
    email: "rahul@example.com",
    phone: "9876543210",
    address: "Delhi",
    idProofType: "Aadhaar Card"
};


// ROOM MANAGEMENT TESTS
describe("Room Management API", () => {

    it("should create a room", async () => {
        const res = await request(app)
            .post("/api/rooms")
            .send(roomData);

        if (res.status !== 201) {
            throw new Error(JSON.stringify(res.body));
        }

        if (res.body.room.roomNo !== 101) {
            throw new Error("Room data mismatch");
        }
    });

    it("should get all rooms", async () => {
        await Room.create(roomData);

        const res = await request(app)
            .get("/api/rooms");

        if (res.status !== 200 || res.body.length !== 1) {
            throw new Error("Failed to get rooms");
        }
    });

    it("should get room by ID", async () => {
        const room = await Room.create(roomData);

        const res = await request(app)
            .get(`/api/rooms/${room._id}`);

        if (res.status !== 200) {
            throw new Error("Failed to get room");
        }
    });

    it("should update room", async () => {
        const room = await Room.create(roomData);

        const res = await request(app)
            .put(`/api/rooms/${room._id}`)
            .send({ pricePerNight: 3000 });

        if (
            res.status !== 200 ||
            res.body.room.pricePerNight !== 3000
        ) {
            throw new Error("Room update failed");
        }
    });

    it("should delete room", async () => {
        const room = await Room.create(roomData);

        const res = await request(app)
            .delete(`/api/rooms/${room._id}`);

        if (res.status !== 200) {
            throw new Error("Room deletion failed");
        }
    });

    it("should reject invalid room price", async () => {
        const res = await request(app)
            .post("/api/rooms")
            .send({ ...roomData, pricePerNight: -100 });

        if (res.status !== 400) {
            throw new Error("Invalid room price was accepted");
        }
    });

});


// CUSTOMER MANAGEMENT TESTS
describe("Customer Management API", () => {

    it("should create a customer", async () => {
        const res = await request(app)
            .post("/api/customers")
            .send(customerData);

        if (
            res.status !== 201 ||
            res.body.data.email !== "rahul@example.com"
        ) {
            throw new Error("Customer creation failed");
        }
    });

    it("should get all customers", async () => {
        await Customer.create(customerData);

        const res = await request(app)
            .get("/api/customers");

        if (res.status !== 200 || res.body.length !== 1) {
            throw new Error("Customer retrieval failed");
        }
    });

    it("should get customer by ID", async () => {
        const customer = await Customer.create(customerData);

        const res = await request(app)
            .get(`/api/customers/${customer._id}`);

        if (res.status !== 200) {
            throw new Error("Customer not found");
        }
    });

    it("should update customer", async () => {
        const customer = await Customer.create(customerData);

        const res = await request(app)
            .put(`/api/customers/${customer._id}`)
            .send({ customerName: "Rahul Kumar" });

        if (
            res.status !== 200 ||
            res.body.data.customerName !== "Rahul Kumar"
        ) {
            throw new Error("Customer update failed");
        }
    });

    it("should delete customer", async () => {
        const customer = await Customer.create(customerData);

        const res = await request(app)
            .delete(`/api/customers/${customer._id}`);

        if (res.status !== 200) {
            throw new Error("Customer deletion failed");
        }
    });

    it("should reject an invalid email", async () => {
        const res = await request(app)
            .post("/api/customers")
            .send({
                ...customerData,
                email: "invalid-email"
            });

        if (res.status !== 400) {
            throw new Error("Invalid email was accepted");
        }
    });

});


// BOOKING MANAGEMENT TESTS
describe("Booking Management API", () => {

    it("should create, retrieve, update and delete a booking",
        async () => {

        const customer = await Customer.create(customerData);
        const room = await Room.create(roomData);

        // Future booking dates
        const checkIn = new Date();
        checkIn.setDate(checkIn.getDate() + 3);
        checkIn.setHours(12, 0, 0, 0);

        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + 2);

        const bookingData = {
            customerId: customer._id.toString(),
            roomId: room._id.toString(),
            checkInDate: checkIn.toISOString(),
            checkOutDate: checkOut.toISOString(),
            numberOfGuest: 2
        };

        // POST
        const created = await request(app)
            .post("/api/bookings")
            .send(bookingData);

        if (
            created.status !== 201 ||
            created.body.data.totalAmount !== 5000
        ) {
            throw new Error("Booking creation or amount calculation failed");
        }

        const bookingId = created.body.data._id;

        // GET ALL
        const all = await request(app)
            .get("/api/bookings");

        if (all.status !== 200 || all.body.length !== 1) {
            throw new Error("Booking retrieval failed");
        }

        // GET BY ID
        const single = await request(app)
            .get(`/api/bookings/${bookingId}`);

        if (single.status !== 200) {
            throw new Error("Booking not found");
        }

        // PUT
        const updated = await request(app)
            .put(`/api/bookings/${bookingId}`)
            .send({
                numberOfGuest: 3,
                bookingStatus: "Confirmed"
            });

        if (
            updated.status !== 200 ||
            updated.body.data.bookingStatus !== "Confirmed"
        ) {
            throw new Error("Booking update failed");
        }

        // DELETE
        const deleted = await request(app)
            .delete(`/api/bookings/${bookingId}`);

        if (deleted.status !== 200) {
            throw new Error("Booking deletion failed");
        }
    });

    it("should reject guests exceeding room capacity", async () => {
        const customer = await Customer.create(customerData);
        const room = await Room.create(roomData);

        const checkIn = new Date();
        checkIn.setDate(checkIn.getDate() + 3);

        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + 2);

        const res = await request(app)
            .post("/api/bookings")
            .send({
                customerId: customer._id.toString(),
                roomId: room._id.toString(),
                checkInDate: checkIn.toISOString(),
                checkOutDate: checkOut.toISOString(),
                numberOfGuest: 10
            });

        if (res.status !== 400) {
            throw new Error("Capacity validation failed");
        }
    });

    it("should reject overlapping room bookings", async () => {
        const customer = await Customer.create(customerData);
        const room = await Room.create(roomData);

        const checkIn = new Date();
        checkIn.setDate(checkIn.getDate() + 3);

        const checkOut = new Date(checkIn);
        checkOut.setDate(checkOut.getDate() + 2);

        const bookingData = {
            customerId: customer._id.toString(),
            roomId: room._id.toString(),
            checkInDate: checkIn.toISOString(),
            checkOutDate: checkOut.toISOString(),
            numberOfGuest: 2
        };

        const first = await request(app)
            .post("/api/bookings")
            .send(bookingData);

        const second = await request(app)
            .post("/api/bookings")
            .send(bookingData);

        if (first.status !== 201 || second.status !== 400) {
            throw new Error("Overlapping booking validation failed");
        }
    });

});


// GENERAL API TEST
describe("General API", () => {

    it("should return 404 for invalid endpoint", async () => {
        const res = await request(app)
            .get("/invalid-endpoint");

        if (res.status !== 404) {
            throw new Error("404 handling failed");
        }
    });

});
