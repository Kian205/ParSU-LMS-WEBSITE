// Server-side rules for a book (SR3). They match client/src/validate.js.
// Returns { values, fields, errors }:
//   values  cleaned data, ready for SQL
//   fields  { field_name: "message" }  (empty when everything is valid)
//   errors  the same messages as an array

const MAX_INT = 2147483647;

function toInt(v) {
  if (typeof v === "number" && Number.isInteger(v)) return v;
  if (typeof v === "string" && /^-?\d{1,10}$/.test(v.trim())) return Number(v.trim());
  return null;
}

export function validateBook(body) {
  const b = body && typeof body === "object" ? body : {};
  const fields = {};

  const isbn = typeof b.isbn === "string" ? b.isbn.trim() : "";
  if (!isbn) fields.isbn = "ISBN is required";
  else if (isbn.length > 20) fields.isbn = "ISBN must be 20 characters or fewer";

  const title = typeof b.title === "string" ? b.title.trim() : "";
  if (!title) fields.title = "Title is required";
  else if (title.length > 200) fields.title = "Title must be 200 characters or fewer";

  const author_id = toInt(b.author_id);
  if (author_id === null || author_id < 1 || author_id > MAX_INT) fields.author_id = "Please choose an author";

  const category_id = toInt(b.category_id);
  if (category_id === null || category_id < 1 || category_id > MAX_INT) fields.category_id = "Please choose a category";

  const publication_year = toInt(b.publication_year);
  if (b.publication_year === undefined || b.publication_year === null || b.publication_year === "")
    fields.publication_year = "Publication year is required";
  else if (publication_year === null || publication_year < 1450 || publication_year > 2100)
    fields.publication_year = "Enter a year between 1450 and 2100";

  return {
    values: { isbn, title, author_id, category_id, publication_year },
    fields,
    errors: Object.values(fields),
  };
}
