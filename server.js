// server.js
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(express.json());

const JWT_SECRET = "secret_key_for_project";

// ================= In-Memory Database =================

let books = [
  {
    isbn: "1111",
    title: "The Odyssey",
    author: "Homer",
    reviews: {}
  },
  {
    isbn: "2222",
    title: "JavaScript Guide",
    author: "Crockford",
    reviews: {}
  },
  {
    isbn: "3333",
    title: "C Programming",
    author: "Dennis Ritchie",
    reviews: {}
  }
];

let users = []; // { username, passwordHash }

// ================= Helper Middleware =================

function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "Token missing" });

  const token = auth.split(" ")[1];

  jwt.verify(token, JWT_SECRET, (err, data) => {
    if (err) return res.status(403).json({ error: "Token Invalid" });
    req.user = data.username;
    next();
  });
}

// ================= TASK 1 — Get all books =================

app.get("/books", (req, res) => {
  res.json(books);
});

// ================= TASK 2 — Get books by ISBN =================

app.get("/books/isbn/:isbn", (req, res) => {
  const book = books.find(b => b.isbn === req.params.isbn);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book);
});

// ================= TASK 3 — Get all books by Author =================

app.get("/books/author/:author", (req, res) => {
  const author = req.params.author.toLowerCase();
  const result = books.filter(b => b.author.toLowerCase().includes(author));
  res.json(result);
});

// ================= TASK 4 — Get all books by Title =================

app.get("/books/title/:title", (req, res) => {
  const title = req.params.title.toLowerCase();
  const result = books.filter(b => b.title.toLowerCase().includes(title));
  res.json(result);
});

// ================= TASK 5 — Get Book Reviews =================

app.get("/books/review/:isbn", (req, res) => {
  const book = books.find(b => b.isbn === req.params.isbn);
  if (!book) return res.status(404).json({ error: "Book not found" });
  res.json(book.reviews);
});

// ================= TASK 6 — Register New User =================

app.post("/register", async (req, res) => {
  const { username, password } = req.body;

  if (users.find(u => u.username === username))
    return res.status(409).json({ error: "User already exists" });

  const hash = await bcrypt.hash(password, 8);

  users.push({ username, passwordHash: hash });

  res.json({ message: "User registered successfully" });
});

// ================= TASK 7 — Login User =================

app.post("/login", async (req, res) => {
  const { username, password } = req.body;

  const user = users.find(u => u.username === username);
  if (!user) return res.status(404).json({ error: "User not found" });

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) return res.status(401).json({ error: "Wrong password" });

  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "2h" });

  res.json({ message: "Login successful", token });
});

// ================= TASK 8 — Add/Modify Book Review =================

app.put("/books/review/:isbn", authMiddleware, (req, res) => {
  const { review } = req.body;
  const book = books.find(b => b.isbn === req.params.isbn);

  if (!book) return res.status(404).json({ error: "Book not found" });

  book.reviews[req.user] = review;

  res.json({ message: "Review Updated", reviews: book.reviews });
});

// ================= TASK 9 — Delete Book Review =================

app.delete("/books/review/:isbn", authMiddleware, (req, res) => {
  const book = books.find(b => b.isbn === req.params.isbn);

  if (!book) return res.status(404).json({ error: "Book not found" });

  delete book.reviews[req.user];

  res.json({ message: "Review Deleted", reviews: book.reviews });
});

// ================= START SERVER =================

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
