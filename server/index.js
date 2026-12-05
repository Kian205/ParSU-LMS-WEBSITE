import express from "express";
import cors from "cors";
import { pool } from "./db.js";
import { validateBook } from "./validate.js";

const app = express();
app.use(express.json({ limit: "10kb" }));

// CORS: only the React site may call this API
const origins = (process.env.CLIENT_URL || "http://localhost:5173")
  .split(",").map((s) => s.trim()).filter(Boolean);
app.use(cors({ origin: origins }));

// ---------- helpers ----------
const MAX_INT = 2147483647;

// SR6: the id must be a positive whole number before it reaches SQL (returns null if not)
function parseId(value) {
  return /^[1-9]\d{0,9}$/.test(value) && Number(value) <= MAX_INT ? Number(value) : null;
}

// SR5: the user gets a short message; the details go to the server log
function serverError(res, err, message) {
  console.error(err);
  res.status(500).json({ error: message });
}

// Turn known database errors into friendly 400 responses; anything else is a generic 500
function writeError(res, err, message) {
  const known = {
    23505: { field: "isbn", text: "This ISBN already exists" },                       // unique violation
    23514: { field: "publication_year", text: "Enter a year between 1450 and 2100" }, // check violation
  };
  let hit = known[err.code];
  if (err.code === "23503") {                                                         // foreign key violation
    hit = err.constraint === "fk_book_category"
      ? { field: "category_id", text: "Please choose a category" }
      : { field: "author_id", text: "Please choose an author" };
  }
  if (hit) {
    return res.status(400).json({ error: hit.text, errors: [hit.text], fields: { [hit.field]: hit.text } });
  }
  return serverError(res, err, message);
}

// One SELECT for list and detail: author/category names via JOIN, plus availability
const BOOK_SELECT = `
  SELECT b.book_id, b.isbn, b.title,
         b.author_id, a.author_name,
         b.category_id, c.category_name,
         b.publication_year,
         NOT EXISTS (
           SELECT 1 FROM borrowing_item bi
           WHERE bi.book_id = b.book_id AND bi.returned_date IS NULL
         ) AS available
  FROM book b
  JOIN author a   ON a.author_id = b.author_id
  JOIN category c ON c.category_id = b.category_id`;

async function findBook(id) {
  const { rows } = await pool.query(`${BOOK_SELECT} WHERE b.book_id = $1`, [id]);
  return rows[0] || null;
}

// ---------- routes ----------
app.get("/", (req, res) => res.json({ status: "ParSU-LMS API is running" }));

// List (newest first). Optional: ?q=text  &category_id=3
app.get("/api/books", async (req, res) => {
  const q = typeof req.query.q === "string" ? req.query.q.trim().slice(0, 100) : "";
  let categoryId = null;
  if (req.query.category_id) {
    categoryId = parseId(String(req.query.category_id));
    if (categoryId === null) return res.status(400).json({ error: "Invalid category filter" });
  }
  // escape LIKE wildcards so "100%" searches for a literal percent sign
  const pattern = q ? `%${q.replace(/[\\%_]/g, "\\$&")}%` : null;

  try {
    const { rows } = await pool.query(
      `${BOOK_SELECT}
       WHERE ($1::text IS NULL OR b.title ILIKE $1 OR a.author_name ILIKE $1 OR b.isbn ILIKE $1)
         AND ($2::int  IS NULL OR b.category_id = $2)
       ORDER BY b.book_id DESC`,
      [pattern, categoryId]
    );
    res.json(rows);
  } catch (err) {
    serverError(res, err, "Could not load the books");
  }
});

// One book
app.get("/api/books/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: "Book not found" });
  try {
    const book = await findBook(id);
    if (!book) return res.status(404).json({ error: "Book not found" });
    res.json(book);
  } catch (err) {
    serverError(res, err, "Could not load the book");
  }
});

// Create
app.post("/api/books", async (req, res) => {
  const { values, fields, errors } = validateBook(req.body);
  if (errors.length) return res.status(400).json({ error: "Please fix the highlighted fields", errors, fields });

  try {
    const { rows } = await pool.query(
      `INSERT INTO book (isbn, title, author_id, category_id, publication_year)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING book_id`,
      [values.isbn, values.title, values.author_id, values.category_id, values.publication_year]
    );
    res.status(201).json(await findBook(rows[0].book_id));
  } catch (err) {
    writeError(res, err, "Could not save the book");
  }
});

// Update
app.put("/api/books/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: "Book not found" });

  const { values, fields, errors } = validateBook(req.body);
  if (errors.length) return res.status(400).json({ error: "Please fix the highlighted fields", errors, fields });

  try {
    const result = await pool.query(
      `UPDATE book
       SET isbn = $1, title = $2, author_id = $3, category_id = $4, publication_year = $5
       WHERE book_id = $6
       RETURNING book_id`,
      [values.isbn, values.title, values.author_id, values.category_id, values.publication_year, id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: "Book not found" });
    res.json(await findBook(id));
  } catch (err) {
    writeError(res, err, "Could not update the book");
  }
});

// Delete
app.delete("/api/books/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (id === null) return res.status(404).json({ error: "Book not found" });

  try {
    const result = await pool.query(`DELETE FROM book WHERE book_id = $1`, [id]);
    if (result.rowCount === 0) return res.status(404).json({ error: "Book not found" });
    res.status(204).end();
  } catch (err) {
    // borrowing_item.book_id is ON DELETE RESTRICT: a book with borrowing records cannot be deleted
    if (err.code === "23503") {
      return res.status(409).json({ error: "This book cannot be deleted because it appears in borrowing records" });
    }
    serverError(res, err, "Could not delete the book");
  }
});

// Lookup tables for the dropdowns (read only)
app.get("/api/authors", async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT author_id, author_name FROM author ORDER BY author_name`);
    res.json(rows);
  } catch (err) {
    serverError(res, err, "Could not load the authors");
  }
});

app.get("/api/categories", async (req, res) => {
  try {
    const { rows } = await pool.query(`SELECT category_id, category_name FROM category ORDER BY category_name`);
    res.json(rows);
  } catch (err) {
    serverError(res, err, "Could not load the categories");
  }
});

// ---------- fallbacks ----------
app.use("/api", (req, res) => res.status(404).json({ error: "Route not found" }));

// Malformed JSON and any other uncaught error
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "The request body is not valid JSON" });
  console.error(err);
  res.status(500).json({ error: "Something went wrong" });
});

// Run a normal server on your laptop; on Vercel, export the app instead
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`));
}

export default app;
