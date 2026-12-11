ParSU-LMS — Library Management System

A web-based Library Management System developed for the Partido State University (ParSU) library. The system is designed to help manage library books and borrowing records through a simple and responsive interface.

Project Overview

ParSU-LMS provides a centralized system for managing library information and transactions. It aims to make book management more organized and efficient.

Main Features

- View and manage library books
- Search and filter books
- View book details
- Add new books
- Edit existing book information
- Delete books with confirmation
- Validate user inputs
- Display loading, empty, error, and success states
- Responsive user interface for desktop and mobile devices

 Technologies Used

| Component | Technology |
|---|---|
| Frontend | React + Vite |
| Backend | Node.js + Express |
| Database | Supabase PostgreSQL |
| Database Driver | Node.js `pg` |
| Hosting | Vercel |
| Version Control | GitHub |

Project Structure

```text
ParSU-LMS-WEBSITE/
├── client/          # React + Vite frontend
├── server/          # Node.js + Express backend
├── database/        # Database schema and seed files
├── .gitignore
└── README.md
```

Requirements

Before running the project locally, install:

- Node.js and npm
- A Supabase PostgreSQL database
- A code editor such as Visual Studio Code

Installation and Setup

1. Clone the Repository

```bash
git clone https://github.com/Kian205/ParSU-LMS-WEBSITE.git
cd ParSU-LMS-WEBSITE
```

2. Set Up the Backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder:

```env
DATABASE_URL=your_supabase_postgresql_connection_string
CLIENT_URL=http://localhost:5173
PORT=3000
```

Replace the database URL with your actual Supabase connection string. Keep this file private and never upload it to GitHub.

Start the backend:

```bash
npm start
```

If the project does not define a start script, check `server/package.json` for the correct command.

### 3. Set Up the Frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the `client` folder:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal, normally:

```text
http://localhost:5173
```

Database

The project uses Supabase PostgreSQL.

The database includes the following tables:

- `category`
- `author`
- `librarian`
- `student`
- `book`
- `borrowing`
- `borrowing_item`

Database schema and seed files are located in the `database/` folder.

**Important:** Do not run the schema or seed scripts again on an already initialized database unless you intentionally want to modify or reset its contents.

Deployment

The application is intended to be deployed using Vercel.

- Backend: Node.js + Express
- Frontend: React + Vite
- Database: Supabase PostgreSQL

Configure the required environment variables in Vercel before deploying.

Never commit `.env` files, passwords, or database credentials to the repository.

Security

- Use environment variables for sensitive configuration.
- Use parameterized SQL queries for database operations.
- Do not expose database credentials in frontend code.
- Keep private configuration files out of GitHub.

Project Purpose

This project was developed as an academic project for the Bachelor of Science in Information Technology (BSIT) program at Partido State University.

---

Project Name: ParSU-LMS  
Project Type: Library Management System  
Institution: Partido State University
