import Link from 'next/link';
import { query } from '@/lib/db';
import styles from '../reports.module.css';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const QuerySchema = z.object({
  page: z.coerce.number().min(1).default(1),
});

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
  const { page } = QuerySchema.parse(rawParams);
  
  const limit = 5; 
  const offset = (page - 1) * limit;

  const res = await query('SELECT * FROM vw_most_borrowed_books LIMIT $1 OFFSET $2', [limit, offset]);
  const books: TopBookRow[] = res.rows;

  const countRes = await query('SELECT COUNT(*) as count FROM vw_most_borrowed_books');
  const totalRows = Number(countRes.rows[0].count);
  const totalPages = Math.ceil(totalRows / limit);

  const kpiRes = await query('SELECT SUM(total_loans) as total, (SELECT title FROM vw_most_borrowed_books WHERE popularity_rank = 1) as top_book FROM vw_most_borrowed_books');
  const globalStats = kpiRes.rows[0];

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
            {books.map((row) => (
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
        <span style={{ alignSelf: 'center', fontWeight: 'bold' }}>PÁGINA {page} DE {totalPages || 1}</span>
        <Link href={`/reports/top?page=${page + 1}`} className={`${styles.pageBtn} ${page >= totalPages ? styles.disabled : ''}`}>SIGUIENTE &rarr;</Link>
      </div>

      <div className={styles.kpiSection}>
        <span className={styles.kpiText}>Libro #1 = {globalStats.top_book}</span>
        <span className={styles.kpiText}>Préstamos Acumulados = {globalStats.total}</span>
      </div>
    </main>
  );
}