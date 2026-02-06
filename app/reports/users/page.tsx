import Link from 'next/link';
import { query } from '@/lib/db';
import styles from '../reports.module.css';

export const dynamic = 'force-dynamic';

interface MemberRow {
  id: number;
  name: string;
  member_type: string;
  joined_at: Date;      
  total_loans: number;
  active_loans: number; 
  overdue_rate: number; 
}

export default async function MemberActivityReport({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  
  const page = typeof params.page === 'string' ? Number(params.page) : 1;
  const search = typeof params.q === 'string' ? params.q : '';
  
  const limit = 5;
  const offset = (page - 1) * limit;

  const queryParams: any[] = [limit, offset];
  let whereClause = '';

  if (search) {
    whereClause = 'WHERE name ILIKE $3'; 
    queryParams.push(`%${search}%`);
  }

  const sql = `
    SELECT * FROM vw_member_activity 
    ${whereClause}
    ORDER BY total_loans DESC 
    LIMIT $1 OFFSET $2
  `;

  const res = await query(sql, queryParams);
  const rows: MemberRow[] = res.rows;

  const countParams: any[] = [];
  let countWhere = '';
  if (search) {
    countWhere = 'WHERE name ILIKE $1'; 
    countParams.push(`%${search}%`);
  }

  const countSql = `SELECT COUNT(*) as count FROM vw_member_activity ${countWhere}`;
  const countRes = await query(countSql, countParams);
  const totalRows = Number(countRes.rows[0].count);
  const totalPages = Math.ceil(totalRows / limit);

  const kpiRes = await query(`
    SELECT 
      COUNT(*) as total_members,
      SUM(total_loans) as all_time_loans
    FROM vw_member_activity
  `);
  const stats = kpiRes.rows[0];

  return (
    <main className={styles.container}>
      <Link href="/" className={styles.backLink}>
        &larr; VOLVER
      </Link>

      <div className={styles.header}>
        <h1 className={styles.title}>ACTIVIDAD DE SOCIOS</h1>
        <p className={styles.description}>
          Análisis de comportamiento y reputación de usuarios.
        </p>
      </div>

      <div className={styles.searchContainer}>
        <form className={styles.searchForm}>
          <input 
            type="text" 
            name="q" 
            placeholder="BUSCAR SOCIO..." 
            defaultValue={search}
            className={styles.searchInput}
            autoComplete="off"
          />
          <button type="submit" className={styles.searchButton}>
            BUSCAR
          </button>
          
          {search && (
            <Link href="/reports/users" className={styles.clearLink}>
              (X) Borrar filtro
            </Link>
          )}
        </form>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Registro</th>
              <th>Préstamos Hist.</th>
              <th>Activos</th>
              <th>Tasa Atraso</th>
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <tr key={row.id}> 
                  <td>{row.name}</td>
                  <td>{row.member_type}</td>
                  <td>{row.joined_at ? new Date(row.joined_at).toLocaleDateString() : '-'}</td>
                  <td>{row.total_loans}</td>
                  <td>{row.active_loans}</td>
                  <td>
                    {Number(row.overdue_rate) > 50 ? (
                      <span style={{ color: 'red', fontWeight: 'bold' }}>{row.overdue_rate}% (ALTA)</span>
                    ) : (
                      <span style={{ color: '#fffffff' }}>{row.overdue_rate}%</span>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: '30px' }}>
                  No se encontraron resultados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        {page > 1 ? (
          <Link href={`/reports/users?page=${page - 1}&q=${search}`} className={styles.pageBtn}>
            &larr; ANTERIOR
          </Link>
        ) : (
          <span className={`${styles.pageBtn} ${styles.disabled}`}>&larr; ANTERIOR</span>
        )}
        
        <span style={{ alignSelf: 'center', fontWeight: 'bold' }}>
           PÁGINA {page} DE {totalPages || 1}
        </span>

        {page < totalPages ? (
          <Link href={`/reports/users?page=${page + 1}&q=${search}`} className={styles.pageBtn}>
            SIGUIENTE &rarr;
          </Link>
        ) : (
          <span className={`${styles.pageBtn} ${styles.disabled}`}>SIGUIENTE &rarr;</span>
        )}
      </div>

      <div className={styles.kpiSection}>
        <span className={styles.kpiText}>Total Socios = {stats.total_members}</span>
        <span className={styles.kpiText}>Préstamos Totales = {stats.all_time_loans}</span>
      </div>
    </main>
  );
}