const express = require("express");
const bodyParser = require("body-parser");
const db = require("./init-db"); 
const authRouter = require('./routes/authRoutes')
const Middleware =require('./middleware/auth')
const app = express();
app.use(bodyParser.json());

app.use(express.json());

app.use("/api", authRouter);

app.use(Middleware)
app.get("/api/ideas", (req, res) => {
  // نقرأ القيم من الـ query parameters
  const { status, sort, order, _limit, _page } = req.query;

  // نبدأ بالـ query الأساسي
  let query = "SELECT * FROM ideas";
  let params = [];

  // Filtering
  if (status) {
    query += " WHERE status = ?";
    params.push(status);
  }

  // Sorting
  if (sort) {
    const sortOrder = order && order.toUpperCase() === "DESC" ? "DESC" : "ASC";
    query += ` ORDER BY ${sort} ${sortOrder}`;
  }

  // Pagination
  if (_limit) {
    const limit = parseInt(_limit);
    const page = parseInt(_page) || 1;
    const offset = (page - 1) * limit;

    query += " LIMIT ? OFFSET ?";
    params.push(limit, offset);
  }

  // تنفيذ الـ query
  db.all(query, params, (err, rows) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({ message: "success", data: rows });
  });
});



app.get("/api/ideas/:id", (req, res) => {
  const id = req.params.id;
  db.get("SELECT * FROM ideas WHERE id = ?", [id], (err, row) => {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    if (!row) {
      return res.status(404).json({ message: "Idea not found" });
    }
    res.json({ message: "success", data: row });
  });
});


app.post("/api/ideas", (req, res) => {
  const { title, description, status } = req.body;
  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }
  const userId =req.user.id
  console.log(userId)
  const insert =
    "INSERT INTO ideas (title, description, status, userId) VALUES (?,?,?,?)";
  db.run(insert, [title, description, status,userId || "Concept"], function (err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.status(201).json({
      message: "success",
      data: { id: this.lastID, title, description, status: status,userId:userId || "Concept" },
    });
  });
});



app.put("/api/ideas/:id", (req, res) => {
  const id = req.params.id;
  const userId = req.user.id;
  const { title, description, status } = req.body;

  if (!title) {
    return res.status(400).json({ error: "Title is required" });
  }


  db.get("SELECT * FROM ideas WHERE id = ?", [id], (err, row) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ message: "Idea not found" });
    }

    
    if (row.userId !== userId) {
      return res.status(403).json({ message: "Not authorized to update this idea" });
    }


    db.run(
      `UPDATE ideas 
       SET title = COALESCE(?,title), 
           description = COALESCE(?,description), 
           status = COALESCE(?,status) 
       WHERE id = ?`,
      [title, description, status, id],
      function (err) {
        if (err) {
          return res.status(400).json({ error: err.message });
        }
        res.json({
          message: "success",
          data: { id, title, description, status },
        });
      }
    );
  });
});


const authMiddleware = require("./middleware/auth");

app.delete("/api/ideas/:id", authMiddleware, (req, res) => {
  const id = req.params.id;
  const userId = req.user.id;


  db.get("SELECT * FROM ideas WHERE id = ?", [id], (err, row) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ message: "Idea not found" });
    }

    if (row.userId !== userId) {
      return res.status(403).json({ message: "Not authorized to delete this idea" });
    }

   
    db.run("DELETE FROM ideas WHERE id = ?", [id], function (err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }
      res.status(200).json({ message: "Idea deleted successfully" });
    });
  });
});


app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
