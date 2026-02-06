import Link from 'next/link';
import { query } from '@/lib/db';
import styles from '../reports.module.css';

export const dynamic = 'force-dynamic';

interface FinesRow {
  member_id: number;
  member_name: string;
  total_fines: number;
  pending_amount: number;
}

export default async function FinesReport({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const search = typeof params.q === 'string' ? params.q : '';

  const whereClause = search ? `AND member_name ILIKE '%${search}%'` : '';

  const sql = `
    SELECT * FROM vw_fines_summary 
    WHERE 1=1 ${whereClause}
    ORDER BY pending_amount DESC
  `;

  const res = await query(sql);
  const rows: FinesRow[] = res.rows;

  const totalDebt = rows.reduce((acc, row) => acc + Number(row.pending_amount), 0);
  const totalDebtors = rows.length;

  return (
    <main className={styles.container}>
      <Link href="/" className={styles.backLink}>
        &larr; VOLVER
      </Link>

      <div className={styles.header}>
        <h1 className={styles.title}>REPORTE DE MULTAS</h1>
        <p className={styles.description}>
          Resumen financiero de deudas pendientes por socio.
        </p>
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
          <button type="submit" className={styles.searchButton}>
            BUSCAR
          </button>
          
          {search && (
            <Link href="/reports/fines" className={styles.clearLink}>
              (X) Borrar filtro
            </Link>
          )}
        </form>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Socio</th>
              <th>Total Multas</th>
              <th>Deuda Pendiente</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <tr key={row.member_id}>
                  <td>{row.member_name}</td>
                  <td>{row.total_fines}</td>
                  <td>${Number(row.pending_amount).toFixed(2)}</td>
                  <td>
                    <span style={{ fontWeight: 'bold' }}>PENDIENTE DE PAGO</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{ textAlign: 'center', padding: '30px', fontStyle: 'italic' }}>
                  No se encontraron deudas pendientes.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className={styles.kpiSection}>
        <span className={styles.kpiText}>Socios con Deuda = {totalDebtors}</span>
        <span className={styles.kpiText}>Monto Total por Cobrar = ${totalDebt.toFixed(2)}</span>
      </div>
    </main>
  );
}