-- ParSU-LMS seed data converted from Seed.sql (MySQL) for Supabase PostgreSQL.
-- Run AFTER supabase_schema.sql, in the Supabase SQL Editor.
-- Safe to run twice: rows that already exist are skipped (ON CONFLICT DO NOTHING).
-- Changes from the MySQL version: removed "USE parsu_lms;", added public. to table names,
-- and added setval() at the end to reset the ID counters.
-- Data fix: borrowing 3 now borrows book 4 (The Hobbit) instead of book 2, because book 2
-- was already on loan in borrowing 1.

INSERT INTO public.student
(student_id, student_no, student_name, course, year_level)
VALUES
(1, '2026-0001', 'Kian Genro Luceño', 'BSIT', 3),
(2, '2026-0002', 'Jj Quinzon', 'BSIT', 3),
(3, '2026-0003', 'Blanch Navarro', 'BSCS', 3)
ON CONFLICT DO NOTHING;

INSERT INTO public.author
(author_id, author_name)
VALUES
(1, 'Robert C. Martin'),
(2, 'J.K. Rowling'),
(3, 'Stephen King'),
(4, 'J.R.R. Tolkien'),
(5, 'Suzanne Collins'),
(6, 'Harper Lee'),
(7, 'George Orwell'),
(8, 'Jane Austen'),
(9, 'F. Scott Fitzgerald'),
(10, 'Stieg Larsson'),
(11, 'Dan Brown'),
(12, 'R.J. Palacio'),
(13, 'George R.R. Martin'),
(14, 'John Green'),
(15, 'David Thomas')
ON CONFLICT DO NOTHING;

INSERT INTO public.category (category_id, category_name)
VALUES
(1, 'Programming'),
(2, 'Fiction'),
(3, 'Horror'),
(4, 'Fantasy'),
(5, 'Dystopian Fiction'),
(6, 'Classic Fiction'),
(7, 'Romance'),
(8, 'Mystery'),
(9, 'Thriller'),
(10, 'Children''s Fiction'),
(11, 'Young Adult Fiction')
ON CONFLICT DO NOTHING;

INSERT INTO public.librarian (librarian_id, librarian_name)
VALUES
(1, 'Ana Cruz'),
(2, 'Mark Garcia')
ON CONFLICT DO NOTHING;

INSERT INTO public.book
(book_id, isbn, title, author_id, category_id, publication_year)
VALUES
(1, '9780132350884', 'Clean Code', 1, 1, 2008),
(2, '9780747532699', 'Harry Potter', 2, 2, 1997),
(3, '9781501142970', 'The Outsider', 3, 3, 2018),
(4, '9780547928227', 'The Hobbit', 4, 4, 1937),
(5, '9780439023481', 'The Hunger Games', 5, 5, 2008),
(6, '9780061120084', 'To Kill a Mockingbird', 6, 6, 1960),
(7, '9780451524935', '1984', 7, 5, 1949),
(8, '9780141439518', 'Pride and Prejudice', 8, 7, 1813),
(9, '9780743273565', 'The Great Gatsby', 9, 6, 1925),
(10, '9780307474278', 'The Girl with the Dragon Tattoo', 10, 8, 2005),
(11, '9780385537858', 'Inferno', 11, 9, 2013),
(12, '9781501124020', 'Wonder', 12, 10, 2012),
(13, '9780553380163', 'A Game of Thrones', 13, 4, 1996),
(14, '9780143127741', 'The Fault in Our Stars', 14, 11, 2012),
(15, '9780135957059', 'The Pragmatic Programmer (20th Anniversary Edition)', 15, 1, 2019)
ON CONFLICT DO NOTHING;

INSERT INTO public.borrowing
(borrowing_id, student_id, librarian_id, borrow_date, due_date)
VALUES
(1, 1, 1, '2026-11-10', '2026-11-17'),
(2, 2, 2, '2026-11-11', '2026-11-18'),
(3, 3, 1, '2026-11-12', '2026-11-19')
ON CONFLICT DO NOTHING;

INSERT INTO public.borrowing_item
(borrowing_id, book_id, returned_date)
VALUES
(1, 1, NULL),
(1, 2, NULL),
(2, 3, '2026-11-15'),
(3, 4, NULL)
ON CONFLICT DO NOTHING;

-- The ids above were inserted explicitly, so move each counter past them.
-- Without this, the next "Add book" fails with "duplicate key".
SELECT setval(pg_get_serial_sequence('public.student',   'student_id'),   (SELECT MAX(student_id)   FROM public.student));
SELECT setval(pg_get_serial_sequence('public.author',    'author_id'),    (SELECT MAX(author_id)    FROM public.author));
SELECT setval(pg_get_serial_sequence('public.category',  'category_id'),  (SELECT MAX(category_id)  FROM public.category));
SELECT setval(pg_get_serial_sequence('public.librarian', 'librarian_id'), (SELECT MAX(librarian_id) FROM public.librarian));
SELECT setval(pg_get_serial_sequence('public.book',      'book_id'),      (SELECT MAX(book_id)      FROM public.book));
SELECT setval(pg_get_serial_sequence('public.borrowing', 'borrowing_id'), (SELECT MAX(borrowing_id) FROM public.borrowing));

-- Quick check: the counts should be student 3, author 15, category 11, librarian 2, book 15, borrowing 3, borrowing_item 4
SELECT 'student' AS table_name, COUNT(*) FROM public.student
UNION ALL SELECT 'author', COUNT(*) FROM public.author
UNION ALL SELECT 'category', COUNT(*) FROM public.category
UNION ALL SELECT 'librarian', COUNT(*) FROM public.librarian
UNION ALL SELECT 'book', COUNT(*) FROM public.book
UNION ALL SELECT 'borrowing', COUNT(*) FROM public.borrowing
UNION ALL SELECT 'borrowing_item', COUNT(*) FROM public.borrowing_item;
