import Link from 'next/link';
import { query } from '@/lib/db';
import styles from '../reports.module.css';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const QuerySchema = z.object({
  q: z.string().optional().default(''),
  page: z.coerce.number().min(1).default(1),
});

interface OverdueRow {
  loan_id: number;
  member_name: string;
  book_title: string;
  due_at: Date;
  days_overdue: number;
  status_severity: string;
  estimated_fine: number;
}

export default async function OverdueReport({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const rawParams = await searchParams;
  const { q: search, page } = QuerySchema.parse(rawParams);
  
  const limit = 5;
  const offset = (page - 1) * limit;

  const queryParams: any[] = [limit, offset];
  let whereClause = '';

  if (search) {
    whereClause = 'WHERE member_name ILIKE $3';
    queryParams.push(`%${search}%`);
  }

  const sql = `
    SELECT * FROM vw_overdue_loans 
    ${whereClause}
    ORDER BY days_overdue DESC 
    LIMIT $1 OFFSET $2
  `;

  const res = await query(sql, queryParams);
  const rows: OverdueRow[] = res.rows;

  const countParams: any[] = [];
  let countWhere = '';
  if (search) {
    countWhere = 'WHERE member_name ILIKE $1';
    countParams.push(`%${search}%`);
  }

  const countSql = `SELECT COUNT(*) as count FROM vw_overdue_loans ${countWhere}`;
  const countRes = await query(countSql, countParams);
  const totalRows = Number(countRes.rows[0].count);
  const totalPages = Math.ceil(totalRows / limit);

  const kpiRes = await query(`
    SELECT 
      COUNT(*) as total_cases,
      SUM(CASE WHEN status_severity = 'CRÍTICO' THEN 1 ELSE 0 END) as critical_cases,
      COALESCE(SUM(estimated_fine), 0) as total_debt
    FROM vw_overdue_loans
  `);
  const stats = kpiRes.rows[0];

  return (
    <main className={styles.container}>
      <Link href="/" className={styles.backLink}>&larr; VOLVER</Link>
      <div className={styles.header}>
        <h1 className={styles.title}>PRÉSTAMOS VENCIDOS</h1>
        <p className={styles.description}>Monitor de morosidad y cálculo de multas estimadas.</p>
      </div>

      <div className={styles.searchContainer}>
        <form className={styles.searchForm}>
          <input 
            type="text" 
            name="q" 
            placeholder="Buscar por nombre del socio" 
            defaultValue={search}
            className={styles.searchInput}
            autoComplete="off"
          />
          <button type="submit" className={styles.searchButton}>BUSCAR</button>
          {search && <Link href="/reports/late" className={styles.clearLink}>(X) Borrar filtro</Link>}
        </form>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Socio</th>
              <th>Libro</th>
              <th>Fecha Límite</th>
              <th>Días Atraso</th>
              <th>Multa Est.</th>
              <th>Severidad</th>
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <tr key={row.loan_id}>
                  <td>{row.member_name}</td>
                  <td>{row.book_title}</td>
                  <td>{new Date(row.due_at).toLocaleDateString()}</td>
                  <td style={{ fontWeight: 'bold' }}>{row.days_overdue}</td>
                  <td>${Number(row.estimated_fine).toFixed(2)}</td>
                  <td>
                    <span style={{ fontWeight: row.status_severity === 'CRÍTICO' ? 'bold' : 'normal' }}>
                      {row.status_severity}
                    </span>
                  </td>
                </tr>
              ))
            ) : (
              <tr><td colSpan={6} style={{ textAlign: 'center', padding: '30px' }}>No se encontraron resultados.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <Link href={`/reports/late?page=${page - 1}&q=${search}`} className={`${styles.pageBtn} ${page <= 1 ? styles.disabled : ''}`}>&larr; ANTERIOR</Link>
        <span style={{ alignSelf: 'center', fontWeight: 'bold' }}>PÁGINA {page} DE {totalPages || 1}</span>
        <Link href={`/reports/late?page=${page + 1}&q=${search}`} className={`${styles.pageBtn} ${page >= totalPages ? styles.disabled : ''}`}>SIGUIENTE &rarr;</Link>
      </div>

      <div className={styles.kpiSection}>
        <span className={styles.kpiText}>Casos Activos = {stats.total_cases}</span>
        <span className={styles.kpiText}>Casos Críticos = {stats.critical_cases}</span>
        <span className={styles.kpiText}>Deuda Total Est. = ${Number(stats.total_debt).toFixed(2)}</span>
      </div>
    </main>
  );
}