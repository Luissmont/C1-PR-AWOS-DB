CREATE OR REPLACE VIEW vw_most_borrowed_books AS
SELECT 
    b.id,
    b.title,
    b.author,
    b.category,
    COUNT(l.id) as total_loans,
    RANK() OVER (ORDER BY COUNT(l.id) DESC) as popularity_rank
FROM books b
JOIN copies c ON b.id = c.book_id
LEFT JOIN loans l ON c.id = l.copy_id
GROUP BY b.id, b.title, b.author, b.category;

CREATE OR REPLACE VIEW vw_overdue_loans AS
WITH ActiveLoans AS (
    SELECT 
        l.id as loan_id,
        m.name as member_name,
        b.title as book_title,
        l.due_at,
        CURRENT_DATE - l.due_at as days_overdue
    FROM loans l
    JOIN members m ON l.member_id = m.id
    JOIN copies c ON l.copy_id = c.id
    JOIN books b ON c.book_id = b.id
    WHERE l.returned_at IS NULL AND l.due_at < CURRENT_DATE
)
SELECT 
    loan_id,
    member_name,
    book_title,
    due_at,
    days_overdue,
    CASE 
        WHEN days_overdue > 30 THEN 'CRÍTICO'
        ELSE 'ADVERTENCIA'
    END as status_severity,
    (days_overdue * 1.00) as estimated_fine
FROM ActiveLoans;

CREATE OR REPLACE VIEW vw_fines_summary AS
SELECT 
    m.id as member_id,
    m.name as member_name,
    COUNT(f.id) as total_fines,
    COALESCE(SUM(CASE WHEN f.paid_at IS NULL THEN f.amount ELSE 0 END), 0) as pending_amount
FROM members m
JOIN loans l ON m.id = l.member_id
JOIN fines f ON l.id = f.loan_id
GROUP BY m.id, m.name
HAVING SUM(CASE WHEN f.paid_at IS NULL THEN f.amount ELSE 0 END) > 0;

CREATE OR REPLACE VIEW vw_member_activity AS
SELECT 
    m.id AS member_id,
    m.name AS member_name,
    m.member_type,
    m.joined_at,
    COUNT(l.id) as total_loans,
    COUNT(CASE WHEN l.returned_at IS NULL THEN 1 END) as active_loans, 
    ROUND(
        COALESCE(
            COUNT(CASE WHEN l.returned_at > l.due_at THEN 1 END)::numeric / NULLIF(COUNT(l.id), 0), 0) * 100, 2) as overdue_rate, -- 👈 Renombrado
    MAX(l.loaned_at) as last_active_date
FROM members m
LEFT JOIN loans l ON m.id = l.member_id
GROUP BY m.id, m.name, m.member_type, m.joined_at 
HAVING COUNT(l.id) > 0;

CREATE OR REPLACE VIEW vw_inventory_health AS
SELECT 
    b.category,
    COUNT(c.id) as total_copies,
    SUM(CASE WHEN c.status = 'Disponible' THEN 1 ELSE 0 END) as available_copies,
    SUM(CASE WHEN c.status = 'Prestado' THEN 1 ELSE 0 END) as loaned_copies,
    SUM(CASE WHEN c.status = 'Perdido' THEN 1 ELSE 0 END) as lost_copies
FROM books b
JOIN copies c ON b.id = c.book_id
GROUP BY b.category;