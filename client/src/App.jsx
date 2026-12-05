import React from 'react';
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen, Search, Plus, ChevronDown, Eye, Pencil, Trash2, X,
  LibraryBig, RefreshCw, AlertCircle, CheckCircle2, SlidersHorizontal,
  ArrowLeft, BookMarked
} from "lucide-react";
import { api } from "./api.js";

const emptyForm = {
  isbn: "",
  title: "",
  author_id: "",
  category_id: "",
  publication_year: "",
};

function App() {
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [page, setPage] = useState("list");
  const [selectedBook, setSelectedBook] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadLookups = useCallback(async () => {
    try {
      const [authorRows, categoryRows] = await Promise.all([
        api.getAuthors(),
        api.getCategories(),
      ]);
      setAuthors(Array.isArray(authorRows) ? authorRows : []);
      setCategories(Array.isArray(categoryRows) ? categoryRows : []);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const loadBooks = useCallback(async (filters = {}) => {
    setLoading(true);
    setError("");
    try {
      const rows = await api.getBooks(filters);
      setBooks(Array.isArray(rows) ? rows : []);
    } catch (err) {
      setError(err.message);
      setBooks([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLookups();
    loadBooks();
  }, [loadLookups, loadBooks]);

  const filteredCountLabel = useMemo(
    () => `${books.length} ${books.length === 1 ? "book" : "books"}`,
    [books.length]
  );

  function handleSearch(event) {
    event.preventDefault();
    setSearch(searchInput);
    setPage("list");
    loadBooks({ q: searchInput, categoryId: categoryFilter });
  }

  function handleCategoryChange(value) {
    setCategoryFilter(value);
    setPage("list");
    loadBooks({ q: search, categoryId: value });
  }

  function openAddForm() {
    setEditingId(null);
    setForm(emptyForm);
    setFormErrors({});
    setError("");
    setPage("form");
  }

  async function openEditForm(book) {
    setEditingId(book.book_id);
    setForm({
      isbn: book.isbn ?? "",
      title: book.title ?? "",
      author_id: String(book.author_id ?? ""),
      category_id: String(book.category_id ?? ""),
      publication_year: String(book.publication_year ?? ""),
    });
    setFormErrors({});
    setError("");
    setPage("form");
  }

  async function openDetails(book) {
    setError("");
    try {
      const detail = await api.getBook(book.book_id);
      setSelectedBook(detail);
    } catch (err) {
      setError(err.message);
    }
  }

  function validateForm() {
    const next = {};
    if (!form.isbn.trim()) next.isbn = "ISBN is required.";
    else if (form.isbn.trim().length > 20) next.isbn = "ISBN must be 20 characters or fewer.";
    if (!form.title.trim()) next.title = "Title is required.";
    else if (form.title.trim().length > 200) next.title = "Title must be 200 characters or fewer.";
    if (!form.author_id) next.author_id = "Please choose an author.";
    if (!form.category_id) next.category_id = "Please choose a category.";
    const year = Number(form.publication_year);
    if (!form.publication_year) next.publication_year = "Publication year is required.";
    else if (!Number.isInteger(year) || year < 1450 || year > 2100) {
      next.publication_year = "Enter a year between 1450 and 2100.";
    }
    setFormErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!validateForm()) return;
    setSaving(true);
    setError("");
    const payload = {
      isbn: form.isbn.trim(),
      title: form.title.trim(),
      author_id: Number(form.author_id),
      category_id: Number(form.category_id),
      publication_year: Number(form.publication_year),
    };
    try {
      if (editingId) {
        await api.updateBook(editingId, payload);
        setNotice("Book details updated successfully.");
      } else {
        await api.createBook(payload);
        setNotice("Book added successfully.");
      }
      setPage("list");
      await loadBooks({ q: search, categoryId: categoryFilter });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(book) {
    const confirmed = window.confirm(`Delete "${book.title}"? This action cannot be undone.`);
    if (!confirmed) return;
    setError("");
    try {
      await api.deleteBook(book.book_id);
      setNotice("Book deleted successfully.");
      await loadBooks({ q: search, categoryId: categoryFilter });
    } catch (err) {
      setError(err.message);
    }
  }

  function backToList() {
    setPage("list");
    setFormErrors({});
    setError("");
  }

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFormErrors((current) => ({ ...current, [name]: "" }));
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={(e) => { e.preventDefault(); backToList(); }}>
          <span className="brand-mark"><LibraryBig size={21} /></span>
          <span>ParSU<span className="brand-light">-LMS</span></span>
        </a>
        <nav className="main-nav" aria-label="Main navigation">
          <a href="#" onClick={(e) => e.preventDefault()}>Dashboard</a>
          <a className="active" href="#" onClick={(e) => { e.preventDefault(); backToList(); }}>Books</a>
          <a className="disabled-link" title="Not included in this CRUD module">Students</a>
          <a className="disabled-link" title="Lookup table">Authors</a>
          <a className="disabled-link" title="Lookup table">Categories</a>
          <a className="disabled-link" title="Not included in this CRUD module">Librarians</a>
          <a className="disabled-link" title="Not included in this CRUD module">Borrowings</a>
        </nav>
        <div className="topbar-tag">LIBRARY MANAGEMENT SYSTEM</div>
      </header>

      <main className="page-wrap">
        <div className="breadcrumb"><span>Library</span><span className="crumb-slash">/</span><strong>{page === "form" ? (editingId ? "Edit Book" : "Add Book") : "Books"}</strong></div>

        {notice && (
          <div className="notice success"><CheckCircle2 size={17} /><span>{notice}</span><button aria-label="Dismiss message" onClick={() => setNotice("")}><X size={16} /></button></div>
        )}
        {error && (
          <div className="notice error-notice"><AlertCircle size={17} /><span>{error}</span><button aria-label="Dismiss error" onClick={() => setError("")}><X size={16} /></button></div>
        )}

        {page === "list" && (
          <>
            <section className="page-heading">
              <div>
                <div className="eyebrow">COLLECTION MANAGEMENT</div>
                <h1>Books</h1>
                <p>Manage the books in your library collection.</p>
              </div>
              <button className="primary-btn" onClick={openAddForm}><Plus size={18} /> Add book</button>
            </section>

            <section className="stats-row">
              <div className="stat-card">
                <span className="stat-icon"><BookOpen size={19} /></span>
                <div><span className="stat-label">BOOKS DISPLAYED</span><strong>{loading ? "—" : books.length}</strong></div>
              </div>
              <div className="stat-card">
                <span className="stat-icon soft"><BookMarked size={19} /></span>
                <div><span className="stat-label">CATEGORIES</span><strong>{categories.length || "—"}</strong></div>
              </div>
              <div className="stat-note"><span className="live-dot"></span> Connected to library records</div>
            </section>

            <section className="content-card">
              <div className="content-card-head">
                <div><h2>Book collection</h2><p>Search, view, and manage book records.</p></div>
                <span className="record-count">{loading ? "Loading…" : filteredCountLabel}</span>
              </div>
              <form className="filters" onSubmit={handleSearch}>
                <div className="search-box">
                  <Search size={18} />
                  <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Search by title, ISBN, or author..." aria-label="Search books" />
                  {searchInput && <button type="button" className="clear-search" onClick={() => { setSearchInput(""); setSearch(""); loadBooks({ categoryId: categoryFilter }); }} aria-label="Clear search"><X size={15} /></button>}
                </div>
                <label className="select-wrap">
                  <SlidersHorizontal size={16} />
                  <select value={categoryFilter} onChange={(e) => handleCategoryChange(e.target.value)} aria-label="Filter by category">
                    <option value="">All categories</option>
                    {categories.map((category) => <option key={category.category_id} value={category.category_id}>{category.category_name}</option>)}
                  </select>
                  <ChevronDown size={15} className="select-chevron" />
                </label>
                <button className="secondary-btn search-submit" type="submit">Search</button>
                <button className="icon-btn refresh-btn" type="button" title="Refresh books" onClick={() => loadBooks({ q: search, categoryId: categoryFilter })}><RefreshCw size={17} /></button>
              </form>

              {loading ? (
                <div className="state-panel"><span className="loader"></span><p>Loading books...</p></div>
              ) : books.length === 0 ? (
                <div className="state-panel empty-state">
                  <span className="empty-icon"><BookOpen size={25} /></span>
                  <h3>No books found</h3>
                  <p>{search || categoryFilter ? "Try changing your search or category filter." : "Your book collection is empty. Add your first book to get started."}</p>
                  {!search && !categoryFilter && <button className="primary-btn" onClick={openAddForm}><Plus size={17} /> Add first book</button>}
                </div>
              ) : (
                <div className="table-scroll">
                  <table className="books-table">
                    <thead><tr><th>ISBN</th><th>BOOK TITLE</th><th>AUTHOR</th><th>CATEGORY</th><th>YEAR</th><th className="actions-heading">ACTIONS</th></tr></thead>
                    <tbody>
                      {books.map((book) => (
                        <tr key={book.book_id}>
                          <td className="isbn-cell" data-label="ISBN">{book.isbn}</td>
                          <td className="title-cell" data-label="Book title"><strong>{book.title}</strong><span>Book ID: {book.book_id}</span></td>
                          <td data-label="Author">{book.author_name || `Author #${book.author_id}`}</td>
                          <td data-label="Category"><span className="category-pill">{book.category_name || `Category #${book.category_id}`}</span></td>
                          <td data-label="Year">{book.publication_year}</td>
                          <td className="row-actions" data-label="Actions">
                            <button className="action-btn" title="View book" onClick={() => openDetails(book)}><Eye size={16} /><span>View</span></button>
                            <button className="action-btn" title="Edit book" onClick={() => openEditForm(book)}><Pencil size={15} /><span>Edit</span></button>
                            <button className="action-btn danger-action" title="Delete book" onClick={() => handleDelete(book)}><Trash2 size={15} /><span>Delete</span></button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="table-footer"><span>Showing {books.length} {books.length === 1 ? "record" : "records"}</span><span>ParSU-LMS · Book records</span></div>
            </section>
          </>
        )}

        {page === "form" && (
          <section className="form-page">
            <button className="back-link" onClick={backToList}><ArrowLeft size={16} /> Back to books</button>
            <div className="page-heading form-heading">
              <div><div className="eyebrow">BOOK RECORD</div><h1>{editingId ? "Edit book" : "Add a new book"}</h1><p>{editingId ? "Update the information for this book." : "Enter the book details to add it to the collection."}</p></div>
            </div>
            <form className="book-form" onSubmit={handleSubmit} noValidate>
              <div className="form-section-title"><span className="form-section-icon"><BookOpen size={18} /></span><div><h2>Book information</h2><p>Fields marked with <b>*</b> are required.</p></div></div>
              <div className="form-grid">
                <FormField label="ISBN" required error={formErrors.isbn}>
                  <input name="isbn" value={form.isbn} onChange={updateField} maxLength="20" placeholder="e.g. 9780132350884" className={formErrors.isbn ? "invalid" : ""} />
                </FormField>
                <FormField label="Publication year" required error={formErrors.publication_year}>
                  <input name="publication_year" type="number" min="1450" max="2100" step="1" value={form.publication_year} onChange={updateField} placeholder="e.g. 2008" className={formErrors.publication_year ? "invalid" : ""} />
                </FormField>
                <div className="full-field">
                  <FormField label="Book title" required error={formErrors.title}>
                    <input name="title" value={form.title} onChange={updateField} maxLength="200" placeholder="Enter the complete book title" className={formErrors.title ? "invalid" : ""} />
                  </FormField>
                </div>
                <FormField label="Author" required error={formErrors.author_id}>
                  <select name="author_id" value={form.author_id} onChange={updateField} className={formErrors.author_id ? "invalid" : ""}>
                    <option value="">Choose an author</option>
                    {authors.map((author) => <option key={author.author_id} value={author.author_id}>{author.author_name}</option>)}
                  </select>
                </FormField>
                <FormField label="Category" required error={formErrors.category_id}>
                  <select name="category_id" value={form.category_id} onChange={updateField} className={formErrors.category_id ? "invalid" : ""}>
                    <option value="">Choose a category</option>
                    {categories.map((category) => <option key={category.category_id} value={category.category_id}>{category.category_name}</option>)}
                  </select>
                </FormField>
              </div>
              <div className="form-actions">
                <button type="button" className="secondary-btn" onClick={backToList}>Cancel</button>
                <button type="submit" className="primary-btn" disabled={saving}>{saving ? "Saving..." : editingId ? "Save changes" : "Add book"}</button>
              </div>
            </form>
          </section>
        )}
      </main>

      <footer className="footer"><span>ParSU-LMS</span><span>Library Management System · Book Catalog</span></footer>

      {selectedBook && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedBook(null); }}>
          <section className="detail-modal" role="dialog" aria-modal="true" aria-labelledby="detail-title">
            <div className="modal-head"><div><div className="eyebrow">BOOK DETAILS</div><h2 id="detail-title">{selectedBook.title}</h2></div><button className="icon-btn" onClick={() => setSelectedBook(null)} aria-label="Close details"><X size={19} /></button></div>
            <div className="detail-cover"><BookOpen size={32} /><span>ParSU-LMS COLLECTION</span></div>
            <dl className="detail-grid">
              <Detail label="Book ID" value={selectedBook.book_id} />
              <Detail label="ISBN" value={selectedBook.isbn} />
              <Detail label="Author" value={selectedBook.author_name || `Author #${selectedBook.author_id}`} />
              <Detail label="Category" value={selectedBook.category_name || `Category #${selectedBook.category_id}`} />
              <Detail label="Publication year" value={selectedBook.publication_year} />
            </dl>
            <div className="modal-actions"><button className="secondary-btn" onClick={() => setSelectedBook(null)}>Close</button><button className="primary-btn" onClick={() => { const book = selectedBook; setSelectedBook(null); openEditForm(book); }}><Pencil size={16} /> Edit book</button></div>
          </section>
        </div>
      )}
    </div>
  );
}

function FormField({ label, required, error, children }) {
  return <label className="field"><span className="field-label">{label}{required && <b> *</b>}</span>{children}{error && <span className="field-error">{error}</span>}</label>;
}

function Detail({ label, value }) {
  return <div className="detail-item"><dt>{label}</dt><dd>{value ?? "—"}</dd></div>;
}

export default App;