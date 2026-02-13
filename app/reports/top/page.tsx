import Link from 'next/link';
import { getTopBooksReport } from '@/lib/actions/reports';
import styles from '../reports.module.css';

export const dynamic = 'force-dynamic';

interface TopBookRow {
  popularity_rank: number;
  title: string;
  author: string;
  category: string;
  total_loans: number;
}

export default async function TopBooksReport({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const rawParams = await searchParams;
  const page = Number(rawParams.page) || 1;

  const response = await getTopBooksReport({ page });

  return (
    <main className={styles.container}>
      <Link href="/" className={styles.backLink}>&larr; VOLVER</Link>
      <div className={styles.header}>
        <h1 className={styles.title}>RANKING DE LIBROS</h1>
        <p className={styles.description}>Listado de popularidad basado en frecuencia de préstamos.</p>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Ranking</th>
              <th>Título</th>
              <th>Autor</th>
              <th>Categoría</th>
              <th>Préstamos Totales</th>
            </tr>
          </thead>
          <tbody>
            {response.data.map((row: TopBookRow) => (
              <tr key={row.title}>
                <td>#{row.popularity_rank}</td>
                <td>{row.title}</td>
                <td>{row.author}</td>
                <td>{row.category}</td>
                <td>{row.total_loans}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <Link href={`/reports/top?page=${page - 1}`} className={`${styles.pageBtn} ${page <= 1 ? styles.disabled : ''}`}>&larr; ANTERIOR</Link>
        <span style={{ alignSelf: 'center', fontWeight: 'bold' }}>PÁGINA {page} DE {response.pagination.totalPages || 1}</span>
        <Link href={`/reports/top?page=${page + 1}`} className={`${styles.pageBtn} ${page >= response.pagination.totalPages ? styles.disabled : ''}`}>SIGUIENTE &rarr;</Link>
      </div>

      <div className={styles.kpiSection}>
        <span className={styles.kpiText}>Libro #1 = {response.stats.top_book}</span>
        <span className={styles.kpiText}>Préstamos Acumulados = {response.stats.total}</span>
      </div>
    </main>
  );
}