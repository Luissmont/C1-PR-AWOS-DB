import Link from 'next/link';
import { getLateLoansReport } from '@/lib/actions/reports';
import styles from '../reports.module.css';

export const dynamic = 'force-dynamic';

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
  const search = typeof rawParams.q === 'string' ? rawParams.q : '';
  const page = Number(rawParams.page) || 1;

  const response = await getLateLoansReport({ q: search, page });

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
            {response.data.length > 0 ? (
              response.data.map((row: OverdueRow) => (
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
        <span style={{ alignSelf: 'center', fontWeight: 'bold' }}>PÁGINA {page} DE {response.pagination.totalPages || 1}</span>
        <Link href={`/reports/late?page=${page + 1}&q=${search}`} className={`${styles.pageBtn} ${page >= response.pagination.totalPages ? styles.disabled : ''}`}>SIGUIENTE &rarr;</Link>
      </div>

      <div className={styles.kpiSection}>
        <span className={styles.kpiText}>Casos Activos = {response.stats.total_cases}</span>
        <span className={styles.kpiText}>Casos Críticos = {response.stats.critical_cases}</span>
        <span className={styles.kpiText}>Deuda Total Est. = ${Number(response.stats.total_debt).toFixed(2)}</span>
      </div>
    </main>
  );
}