# ParSU-LMS React Frontend

React + Vite frontend for the ParSU-LMS book CRUD module. It follows the original prototype's slate-blue and cream color palette and uses the existing `book`, `author`, and `category` tables.

## Features

- View books in a responsive list
- Search by title, ISBN, or author (search is sent to the API)
- Filter books by category
- View a book's full details
- Add and edit books with browser-side validation
- Confirm before deleting a book
- Load author and category names from read-only lookup endpoints
- Display API loading, empty, success, and error states

## Run locally

1. Make sure the Express API is running.
2. Open this folder in VS Code.
3. Install dependencies:

   ```bash
   npm.cmd install
   ```

4. Copy `.env.example` to `.env` and update `VITE_API_URL` if your API uses a different address.
5. Start the frontend:

   ```bash
   npm.cmd run dev
   ```

6. Open the local URL shown by Vite, usually `http://localhost:5173`.

## API endpoints expected

The frontend expects the Express API to provide:

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/books?q=&category_id=` | List, search, and filter books |
| GET | `/api/books/:id` | Get one book |
| POST | `/api/books` | Add a book |
| PUT | `/api/books/:id` | Update a book |
| DELETE | `/api/books/:id` | Delete a book |
| GET | `/api/authors` | Author dropdown options |
| GET | `/api/categories` | Category dropdown options |

### Book fields

The API should accept and return these fields:

- `book_id`
- `isbn`
- `title`
- `author_id`
- `category_id`
- `publication_year`
- `author_name` (joined display value)
- `category_name` (joined display value)

The API list endpoint should return an array of books. The author and category endpoints should return arrays. If your Express API returns a different response shape, update `src/api.js` to match it.

## Important

This is the **React frontend only**. It does not include the Express backend or Supabase database. CRUD actions will work after the matching API routes are implemented and connected. Do not put your Supabase password or database connection string in this frontend.
