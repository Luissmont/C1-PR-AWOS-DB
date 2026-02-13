import Link from 'next/link';
import { getStockReport } from '@/lib/actions/reports';
import styles from '../reports.module.css';

export const dynamic = 'force-dynamic';

interface InventoryRow {
  category: string;
  total_copies: number;
  available_copies: number;
  loaned_copies: number;
  lost_copies: number;
}

export default async function InventoryReport() {
  const response = await getStockReport();
  const inventory = response.data;

  const totalStock = inventory.reduce((acc: number, item: any) => acc + Number(item.total_copies), 0);
  const totalLoaned = inventory.reduce((acc: number, item: any) => acc + Number(item.loaned_copies), 0);
  const totalLost = inventory.reduce((acc: number, item: any) => acc + Number(item.lost_copies), 0);
  const totalAvailable = totalStock - totalLoaned - totalLost;

  return (
    <main className={styles.container}>
      <Link href="/" className={styles.backLink}>
        &larr; VOLVER
      </Link>

      <div className={styles.header}>
        <h1 className={styles.title}>INVENTARIO GENERAL</h1>
        <p className={styles.description}>
          Reporte de disponibilidad y estado físico del catálogo.
        </p>
      </div>

      <div className={styles.tableContainer}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Categoría</th>
              <th>Total</th>
              <th>Disponibles</th>
              <th>Prestados</th>
              <th>Perdidos</th>
              <th>Observación</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map((row: InventoryRow) => (
              <tr key={row.category}>
                <td>{row.category}</td>
                <td>{row.total_copies}</td>
                <td>{row.available_copies}</td>
                <td>{row.loaned_copies}</td>
                <td>{row.lost_copies}</td>
                <td>
                  {Number(row.lost_copies) > 0 ? (
                    <span>Revisar pérdidas</span>
                  ) : (
                    <span>Correcto</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.kpiSection}>
        <span className={styles.kpiText}>Total Acervo = {totalStock}</span>
        <span className={styles.kpiText}>En Estantería = {totalAvailable}</span>
        <span className={styles.kpiText}>Circulando = {totalLoaned}</span>
        <span className={styles.kpiText}>Baja / Pérdida = {totalLost}</span>
      </div>
    </main>
  );
}