import Link from 'next/link';
import Image from 'next/image';
import styles from './page.module.css';

export default function Home() {
  return (
    <main className={styles.main}>
      <h1 className={styles.title}>B-I-B-L-I-O-T-E-C-A</h1>
      
      <div className={styles.grid}>
        
        <Link href="/reports/stock" className={styles.cardContainer}>
          <div className={`${styles.cardInner} ${styles.blue}`}>
            <div className={styles.cardFront}>
              <Image src="/copies.svg" alt="Inventario" width={110} height={110} />
              <h2>Inventario</h2>
            </div>
            <div className={styles.cardBack}>
              <p>Disponibilidad de libros por categoría y estado actual del almacén.</p>
            </div>
          </div>
        </Link>

        <Link href="/reports/late" className={styles.cardContainer}>
          <div className={`${styles.cardInner} ${styles.red}`}>
            <div className={styles.cardFront}>
              <Image src="/loons.svg" alt="Vencidos" width={110} height={110} />
              <h2>Vencidos</h2>
            </div>
            <div className={styles.cardBack}>
              <p>Listado de usuarios morosos, días de retraso y cálculo de deudas.</p>
            </div>
          </div>
        </Link>

        <Link href="/reports/fines" className={styles.cardContainer}>
          <div className={`${styles.cardInner} ${styles.gray}`}>
            <div className={styles.cardFront}>
              <Image src="/fines.svg" alt="Multas" width={110} height={110} />
              <h2>Multas</h2>
            </div>
            <div className={styles.cardBack}>
              <p>Resumen financiero detallado de multas pagadas y saldos pendientes.</p>
            </div>
          </div>
        </Link>

        <Link href="/reports/top" className={styles.cardContainer}>
          <div className={`${styles.cardInner} ${styles.yellow}`}>
            <div className={styles.cardFront}>
              <Image src="/books.svg" alt="Top Libros" width={110} height={110} />
              <h2>Top Libros</h2>
            </div>
            <div className={styles.cardBack}>
              <p>Ranking de popularidad basado en la frecuencia de préstamos históricos.</p>
            </div>
          </div>
        </Link>

        <Link href="/reports/users" className={styles.cardContainer}>
          <div className={`${styles.cardInner} ${styles.beige}`}>
            <div className={styles.cardFront}>
              <Image src="/members.svg" alt="Socios" width={110} height={110} />
              <h2>Socios</h2>
            </div>
            <div className={styles.cardBack}>
              <p>Análisis de actividad de usuarios y comportamiento de devoluciones.</p>
            </div>
          </div>
        </Link>

      </div>
    </main>
  );
}