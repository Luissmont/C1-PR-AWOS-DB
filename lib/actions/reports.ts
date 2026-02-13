'use server';

import { query } from '@/lib/db';
import { z } from 'zod';


const UsersQuerySchema = z.object({
    q: z.string().optional().default(''),
    page: z.coerce.number().min(1).default(1),
});

const LateQuerySchema = z.object({
    q: z.string().optional().default(''),
    page: z.coerce.number().min(1).default(1),
});

const TopQuerySchema = z.object({
    page: z.coerce.number().min(1).default(1),
});

const FinesQuerySchema = z.object({
    q: z.string().optional().default(''),
});


export async function getUsersReport(searchParams: { q?: string; page?: string | number }) {
    const { q: search, page } = UsersQuerySchema.parse(searchParams);

    const limit = 5;
    const offset = (page - 1) * limit;

    const queryParams: any[] = [limit, offset];
    let whereClause = '';
    let countWhereClause = '';

    if (search) {
        whereClause = 'WHERE member_name ILIKE $3';
        countWhereClause = 'WHERE member_name ILIKE $1';
        queryParams.push(`%${search}%`);
    }

    const sql = `
    SELECT * FROM vw_member_activity 
    ${whereClause}
    ORDER BY total_loans DESC 
    LIMIT $1 OFFSET $2
  `;

    const [dataRes, countRes, kpiRes] = await Promise.all([
        query(sql, queryParams),
        query(
            `SELECT COUNT(*) as count FROM vw_member_activity ${countWhereClause}`,
            search ? [`%${search}%`] : undefined
        ),
        query(`SELECT COUNT(*) as total_members, SUM(total_loans) as all_time_loans FROM vw_member_activity`),
    ]);

    const totalRows = Number(countRes.rows[0].count);
    const totalPages = Math.ceil(totalRows / limit);

    return {
        data: dataRes.rows,
        pagination: {
            page,
            limit,
            totalRows,
            totalPages,
        },
        stats: kpiRes.rows[0],
    };
}

export async function getLateLoansReport(searchParams: { q?: string; page?: string | number }) {
    const { q: search, page } = LateQuerySchema.parse(searchParams);

    const limit = 5;
    const offset = (page - 1) * limit;

    const queryParams: any[] = [limit, offset];
    let whereClause = '';
    let countWhereClause = '';

    if (search) {
        whereClause = 'WHERE member_name ILIKE $3';
        countWhereClause = 'WHERE member_name ILIKE $1';
        queryParams.push(`%${search}%`);
    }

    const sql = `
    SELECT * FROM vw_overdue_loans 
    ${whereClause}
    ORDER BY days_overdue DESC 
    LIMIT $1 OFFSET $2
  `;

    const [dataRes, countRes, kpiRes] = await Promise.all([
        query(sql, queryParams),
        query(
            `SELECT COUNT(*) as count FROM vw_overdue_loans ${countWhereClause}`,
            search ? [`%${search}%`] : undefined
        ),
        query(`
      SELECT 
        COUNT(*) as total_cases,
        SUM(CASE WHEN status_severity = 'CRÍTICO' THEN 1 ELSE 0 END) as critical_cases,
        COALESCE(SUM(estimated_fine), 0) as total_debt
      FROM vw_overdue_loans
    `),
    ]);

    const totalRows = Number(countRes.rows[0].count);
    const totalPages = Math.ceil(totalRows / limit);

    return {
        data: dataRes.rows,
        pagination: { page, limit, totalRows, totalPages },
        stats: kpiRes.rows[0],
    };
}

export async function getStockReport() {
    const result = await query('SELECT * FROM vw_inventory_health ORDER BY total_copies DESC');

    return {
        data: result.rows,
    };
}

export async function getTopBooksReport(searchParams: { page?: string | number }) {
    const { page } = TopQuerySchema.parse(searchParams);

    const limit = 5;
    const offset = (page - 1) * limit;

    const [dataRes, countRes, kpiRes] = await Promise.all([
        query('SELECT * FROM vw_most_borrowed_books LIMIT $1 OFFSET $2', [limit, offset]),
        query('SELECT COUNT(*) as count FROM vw_most_borrowed_books'),
        query(`
      SELECT 
        SUM(total_loans) as total,
        MAX(CASE WHEN popularity_rank = 1 THEN title END) as top_book
      FROM vw_most_borrowed_books
    `),
    ]);

    const totalRows = Number(countRes.rows[0].count);
    const totalPages = Math.ceil(totalRows / limit);

    return {
        data: dataRes.rows,
        pagination: { page, limit, totalRows, totalPages },
        stats: kpiRes.rows[0],
    };
}

export async function getFinesReport(searchParams: { q?: string }) {
    const { q: search } = FinesQuerySchema.parse(searchParams);

    const queryParams: any[] = [];
    let whereClause = 'WHERE 1=1';

    if (search) {
        whereClause += ' AND member_name ILIKE $1';
        queryParams.push(`%${search}%`);
    }

    const sql = `
    SELECT * FROM vw_fines_summary 
    ${whereClause}
    ORDER BY pending_amount DESC
  `;

    const res = await query(sql, queryParams.length > 0 ? queryParams : undefined);
    const rows = res.rows;

    const totalDebt = rows.reduce((acc: number, row: any) => acc + Number(row.pending_amount), 0);
    const totalDebtors = rows.length;

    return {
        data: rows,
        stats: {
            total_debtors: totalDebtors,
            total_debt: totalDebt,
        },
    };
}
