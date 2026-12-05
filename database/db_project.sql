


SET NAMES utf8mb4;



CREATE TABLE IF NOT EXISTS `category` (
    `category_id` INT NOT NULL AUTO_INCREMENT,
    `category_name` VARCHAR(100) NOT NULL,

    PRIMARY KEY (`category_id`),
    UNIQUE KEY `category_name` (`category_name`)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;




CREATE TABLE IF NOT EXISTS `author` (
    `author_id` INT NOT NULL AUTO_INCREMENT,
    `author_name` VARCHAR(100) NOT NULL,

    PRIMARY KEY (`author_id`)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;




CREATE TABLE IF NOT EXISTS `librarian` (
    `librarian_id` INT NOT NULL AUTO_INCREMENT,
    `librarian_name` VARCHAR(100) NOT NULL,

    PRIMARY KEY (`librarian_id`)
) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS `student` (
    `student_id` INT NOT NULL AUTO_INCREMENT,
    `student_no` VARCHAR(20) NOT NULL,
    `student_name` VARCHAR(100) NOT NULL,
    `course` VARCHAR(100) NOT NULL,
    `year_level` TINYINT NOT NULL,

    PRIMARY KEY (`student_id`),
    UNIQUE KEY `student_no` (`student_no`),

    CONSTRAINT `chk_year_level`
    CHECK (`year_level` BETWEEN 1 AND 4)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;


CREATE TABLE IF NOT EXISTS `book` (
    `book_id` INT NOT NULL AUTO_INCREMENT,
    `isbn` VARCHAR(20) NOT NULL,
    `title` VARCHAR(200) NOT NULL,
    `author_id` INT NOT NULL,
    `category_id` INT NOT NULL,
    `publication_year` SMALLINT NOT NULL,

    PRIMARY KEY (`book_id`),
    UNIQUE KEY `isbn` (`isbn`),

    KEY `fk_book_author` (`author_id`),
    KEY `fk_book_category` (`category_id`),

    CONSTRAINT `fk_book_author`
        FOREIGN KEY (`author_id`)
        REFERENCES `author` (`author_id`)
        ON DELETE RESTRICT,

    CONSTRAINT `fk_book_category`
        FOREIGN KEY (`category_id`)
        REFERENCES `category` (`category_id`)
        ON DELETE RESTRICT,

    CONSTRAINT `chk_publication_year`
        CHECK (`publication_year` BETWEEN 1450 AND 2100)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;




CREATE TABLE IF NOT EXISTS `borrowing` (
    `borrowing_id` INT NOT NULL AUTO_INCREMENT,
    `student_id` INT NOT NULL,
    `librarian_id` INT NOT NULL,
    `borrow_date` DATE NOT NULL,
    `due_date` DATE NOT NULL,

    PRIMARY KEY (`borrowing_id`),

    KEY `fk_borrowing_student` (`student_id`),
    KEY `fk_borrowing_librarian` (`librarian_id`),

    CONSTRAINT `fk_borrowing_librarian`
        FOREIGN KEY (`librarian_id`)
        REFERENCES `librarian` (`librarian_id`)
        ON DELETE RESTRICT,

    CONSTRAINT `fk_borrowing_student`
        FOREIGN KEY (`student_id`)
        REFERENCES `student` (`student_id`)
        ON DELETE RESTRICT,

    CONSTRAINT `chk_due_date`
        CHECK (`due_date` >= `borrow_date`)

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;




CREATE TABLE IF NOT EXISTS `borrowing_item` (
    `borrowing_id` INT NOT NULL,
    `book_id` INT NOT NULL,
    `returned_date` DATE DEFAULT NULL,

    PRIMARY KEY (`borrowing_id`, `book_id`),

    KEY `fk_item_book` (`book_id`),

    CONSTRAINT `fk_item_book`
        FOREIGN KEY (`book_id`)
        REFERENCES `book` (`book_id`)
        ON DELETE RESTRICT,

    CONSTRAINT `fk_item_borrowing`
        FOREIGN KEY (`borrowing_id`)
        REFERENCES `borrowing` (`borrowing_id`)
        ON DELETE CASCADE

) ENGINE=InnoDB
DEFAULT CHARSET=utf8mb4
COLLATE=utf8mb4_unicode_ci;

USE parsu_lms;

INSERT INTO student
(student_id, student_no, student_name, course, year_level)
VALUES
(1, '2026-0001', 'Kian Genro Luceño', 'BSIT', 3),
(2, '2026-0002', 'Jj Quinzon', 'BSIT', 3),
(3, '2026-0003', 'Blanch Navarro', 'BSCS', 3);

INSERT INTO author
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
(15, 'David Thomas');

INSERT INTO category (category_id, category_name)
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
(11, 'Young Adult Fiction');

INSERT INTO librarian (librarian_id, librarian_name)
VALUES
(1, 'Ana Cruz'),
(2, 'Mark Garcia');

INSERT INTO book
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
(15, '9780135957059', 'The Pragmatic Programmer (20th Anniversary Edition)', 15, 1, 2019);

INSERT INTO borrowing
(borrowing_id, student_id, librarian_id, borrow_date, due_date)
VALUES
(1, 1, 1, '2026-11-10', '2026-11-17'),
(2, 2, 2, '2026-11-11', '2026-11-18'),
(3, 3, 1, '2026-11-12', '2026-11-19');

INSERT INTO borrowing_item
(borrowing_id, book_id, returned_date)
VALUES
(1, 1, NULL),
(1, 2, NULL),
(2, 3, '2026-11-15'),
(3, 2, NULL);
