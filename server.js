const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "Testuk@123", // YOUR PASSWORD
    database: "campus_food_ordering"
});

db.connect(err => { if (err) throw err; console.log("MySQL Connected..."); });

// ================================================================
//  STUDENT ROUTES
// ================================================================

app.post("/signup", (req, res) => {
    const { student_id, Name, Phone_No, Email, Hostel_Name } = req.body;
    const sql = "INSERT INTO STUDENT (student_id, Name, Phone_No, Email, Hostel_Name) VALUES (?, ?, ?, ?, ?)";
    db.query(sql, [student_id, Name, Phone_No, Email, Hostel_Name], (err) => {
        if (err) return res.status(500).send(err.sqlMessage);
        res.send("Success");
    });
});

app.post("/login", (req, res) => {
    db.query("SELECT * FROM STUDENT WHERE Email = ?", [req.body.email], (err, result) => {
        if (err) throw err;
        if (result.length > 0) res.json(result[0]);
        else res.status(404).send("Not Found");
    });
});

app.get("/restaurants", (req, res) => {
    db.query("SELECT * FROM RESTAURANT", (err, result) => { if (err) throw err; res.json(result); });
});

app.get("/menu/:rid", (req, res) => {
    db.query("SELECT * FROM MENU_ITEM WHERE restaurant_id = ?", [req.params.rid], (err, result) => { if (err) throw err; res.json(result); });
});

app.get("/delivery/:rid", (req, res) => {
    db.query("SELECT Name FROM DELIVERY_STAFF WHERE restaurant_id = ?", [req.params.rid], (err, result) => {
        if (err) throw err;
        res.json(result[0] || { Name: "Express Rider" });
    });
});

app.post("/order", (req, res) => {
    const { order_id, total, student_id, restaurant_id } = req.body;
    const sql = "INSERT INTO ORDERS (order_id, Order_date, Total_Amount, Order_status, student_id, restaurant_id) VALUES (?, CURDATE(), ?, 'Confirmed', ?, ?)";
    db.query(sql, [order_id, total, student_id, restaurant_id], (err) => {
        if (err) return res.status(500).send(err);
        res.send("Order Placed");
    });
});

// ================================================================
//  ADMIN ROUTES
// ================================================================

app.get("/admin/stats", (req, res) => {
    const sql = "SELECT COUNT(*) as TotalOrders, IFNULL(SUM(Total_Amount), 0) as Revenue FROM ORDERS";
    db.query(sql, (err, result) => {
        if (err) { console.error("Stats Error:", err); return res.status(500).send(err); }
        res.json(result[0]);
    });
});

app.get("/admin/orders", (req, res) => {
    const sql = `
        SELECT O.order_id, S.Name as Student, R.Restaurant_Name, O.Total_Amount, O.Order_date 
        FROM ORDERS O 
        LEFT JOIN STUDENT S ON O.student_id = S.student_id 
        LEFT JOIN RESTAURANT R ON O.restaurant_id = R.restaurant_id
        ORDER BY O.order_id DESC`;
    db.query(sql, (err, result) => {
        if (err) { console.error("Order List Error:", err); return res.status(500).send(err); }
        res.json(result);
    });
});

// ================================================================
//  STAFF ROUTES  (NEW)
// ================================================================

/**
 * GET /staff/login/:delivery_id
 * Verifies a delivery staff member by their delivery_id
 * Returns their profile + restaurant name
 */
app.get("/staff/login/:delivery_id", (req, res) => {
    const sql = `
        SELECT D.delivery_id, D.Name, D.Delivery_area, D.restaurant_id,
               R.Restaurant_Name
        FROM DELIVERY_STAFF D
        JOIN RESTAURANT R ON D.restaurant_id = R.restaurant_id
        WHERE D.delivery_id = ?`;
    db.query(sql, [req.params.delivery_id], (err, result) => {
        if (err) { console.error("Staff Login Error:", err); return res.status(500).send(err); }
        if (result.length === 0) return res.status(404).send("Staff not found");
        res.json(result[0]);
    });
});

/**
 * GET /staff/orders/:delivery_id
 * Returns all orders assigned to a delivery staff member
 * (Orders from the restaurant this staff belongs to)
 * Joins ORDERS + STUDENT so we can show hostel & student name
 */
app.get("/staff/orders/:delivery_id", (req, res) => {
    // First get the restaurant_id for this delivery staff
    db.query("SELECT restaurant_id FROM DELIVERY_STAFF WHERE delivery_id = ?", [req.params.delivery_id], (err, staffResult) => {
        if (err) return res.status(500).send(err);
        if (staffResult.length === 0) return res.status(404).send("Staff not found");

        const restaurant_id = staffResult[0].restaurant_id;

        const sql = `
            SELECT O.order_id, O.Order_date, O.Total_Amount, O.Order_status,
                   S.Name AS Student_Name, S.Hostel_Name, S.Phone_No AS Student_Phone
            FROM ORDERS O
            JOIN STUDENT S ON O.student_id = S.student_id
            WHERE O.restaurant_id = ?
            ORDER BY O.order_id DESC`;

        db.query(sql, [restaurant_id], (err2, result) => {
            if (err2) { console.error("Staff Orders Error:", err2); return res.status(500).send(err2); }
            res.json(result);
        });
    });
});

/**
 * PUT /staff/deliver/:order_id
 * Marks an order as Delivered — the delivery staff uses this button
 */
app.put("/staff/deliver/:order_id", (req, res) => {
    const sql = "UPDATE ORDERS SET Order_status = 'Delivered' WHERE order_id = ?";
    db.query(sql, [req.params.order_id], (err, result) => {
        if (err) { console.error("Mark Delivered Error:", err); return res.status(500).send(err); }
        if (result.affectedRows === 0) return res.status(404).send("Order not found");
        res.send("Order marked as Delivered");
    });
});

// ================================================================

app.listen(3000, () => console.log("Server running on port 3000"));
