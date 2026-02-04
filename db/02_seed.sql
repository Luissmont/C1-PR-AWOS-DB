TRUNCATE TABLE fines, loans, copies, books, members RESTART IDENTITY CASCADE;

INSERT INTO members (name, email, member_type, joined_at) VALUES
('Luis Dev', 'luis@library.com', 'STUDENT', '2023-01-15'),
('Maria Garcia', 'maria.g@library.com', 'TEACHER', '2023-02-20'),
('Juan Perez', 'juan.p@test.com', 'STANDARD', '2023-03-10'),
('Ana Torres', 'ana.t@test.com', 'STUDENT', '2023-03-15'),
('Carlos Ruiz', 'carlos.r@test.com', 'STANDARD', '2023-04-01'),
('Laura Diaz', 'laura.d@test.com', 'TEACHER', '2023-04-05'),
('Pedro Pascal', 'pedro.p@actor.com', 'STANDARD', '2023-05-12'),
('Sofia Vergara', 'sofia.v@actor.com', 'STANDARD', '2023-05-20'),
('Elon Musk', 'elon@space.com', 'STUDENT', '2023-06-01'),
('Bill Gates', 'bill@ms.com', 'TEACHER', '2023-06-15'),
('Steve Jobs', 'steve@apple.com', 'STUDENT', '2023-07-01'),
('Linus Torvalds', 'linus@linux.com', 'TEACHER', '2023-07-20'),
('Ada Lovelace', 'ada@history.com', 'STUDENT', '2023-08-01'),
('Grace Hopper', 'grace@history.com', 'TEACHER', '2023-08-10'),
('Alan Turing', 'alan@history.com', 'STUDENT', '2023-08-15');

INSERT INTO books (title, author, category, isbn) VALUES
('Clean Code', 'Robert C. Martin', 'Software', '978-0132350884'),
('The Pragmatic Programmer', 'Andy Hunt', 'Software', '978-0201616224'),
('Design Patterns', 'Erich Gamma', 'Software', '978-0201633610'),
('Intro to Algorithms', 'Thomas Cormen', 'Education', '978-0262033848'),
('Harry Potter 1', 'J.K. Rowling', 'Fiction', '978-0590353427'),
('Harry Potter 2', 'J.K. Rowling', 'Fiction', '978-0439064873'),
('Lord of the Rings', 'J.R.R. Tolkien', 'Fiction', '978-0544003415'),
('To Kill a Mockingbird', 'Harper Lee', 'Classic', '978-0061120084'),
('1984', 'George Orwell', 'Classic', '978-0451524935'),
('The Great Gatsby', 'F. Scott Fitzgerald', 'Classic', '978-0743273565');


INSERT INTO copies (book_id, barcode, status) VALUES
(1, 'CC-001', 'Prestado'), (1, 'CC-002', 'Prestado'), (1, 'CC-003', 'Disponible');
INSERT INTO copies (book_id, barcode, status) VALUES
(5, 'HP1-001', 'Prestado'), (5, 'HP1-002', 'Perdido');
INSERT INTO copies (book_id, barcode, status) VALUES
(2, 'PP-001', 'Disponible'), (3, 'DP-001', 'MAINTENANCE'),
(4, 'ALG-001', 'Prestado'), (6, 'HP2-001', 'Disponible'),
(7, 'LOTR-001', 'Prestado'), (8, 'TKM-001', 'Disponible'),
(9, '1984-001', 'Prestado');

INSERT INTO loans (copy_id, member_id, Prestado_at, due_at, returned_at) VALUES
(1, 1, '2023-10-01', '2023-10-15', NULL), 
(2, 2, '2023-11-01', '2023-11-15', NULL), 
(4, 3, '2023-12-01', '2023-12-15', NULL), 
(8, 9, '2024-01-01', '2024-01-15', NULL); 

INSERT INTO loans (copy_id, member_id, Prestado_at, due_at, returned_at) VALUES
(3, 4, CURRENT_DATE, CURRENT_DATE + 15, NULL),
(6, 5, CURRENT_DATE - 5, CURRENT_DATE + 10, NULL);

INSERT INTO loans (copy_id, member_id, Prestado_at, due_at, returned_at) VALUES
(1, 1, '2023-01-01', '2023-01-15', '2023-01-10'), 
(1, 1, '2023-02-01', '2023-02-15', '2023-02-20'), 
(5, 2, '2023-03-01', '2023-03-15', '2023-03-10');

INSERT INTO fines (loan_id, amount, paid_at) VALUES
(8, 5.00, '2023-02-25');

INSERT INTO fines (loan_id, amount, paid_at) VALUES
(1, 50.00, NULL), 
(2, 25.00, NULL),
(3, 10.00, NULL);