// client.js
const axios = require("axios");
const BASE = "http://localhost:3000";

// =====================================================
// TASK 10 — Get all books using ASYNC CALLBACK
// =====================================================
async function getAllBooks(callback) {
  try {
    const res = await axios.get(`${BASE}/books`);
    callback(null, res.data);
  } catch (err) {
    callback(err);
  }
}

// =====================================================
// TASK 11 — Search by ISBN using PROMISES
// =====================================================
function searchByISBN(isbn) {
  return axios.get(`${BASE}/books/isbn/${isbn}`);
}

// =====================================================
// TASK 12 — Search by Author using ASYNC/AWAIT
// =====================================================
async function searchByAuthor(author) {
  const res = await axios.get(`${BASE}/books/author/${author}`);
  return res.data;
}

// =====================================================
// TASK 13 — Search by Title using PROMISES
// =====================================================
function searchByTitle(title) {
  return axios.get(`${BASE}/books/title/${title}`);
}

// =====================================================
// DEMO CALLS (RUN: node client.js)
// =====================================================
async function demo() {
  console.log("TASK 10:");
  getAllBooks((err, data) => {
    if (err) return console.log("Error:", err.message);
    console.log(data);
  });

  console.log("TASK 11:");
  searchByISBN("1111").then(res => console.log(res.data));

  console.log("TASK 12:");
  console.log(await searchByAuthor("homer"));

  console.log("TASK 13:");
  searchByTitle("Odyssey").then(res => console.log(res.data));
}

demo();
