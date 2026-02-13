'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { FormEvent, useState } from 'react';
import styles from '../reports.module.css';

export function SearchForm({ currentSearch, reportPath = '/reports/users' }: { currentSearch: string; reportPath?: string }) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [searchValue, setSearchValue] = useState(currentSearch);

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const params = new URLSearchParams(searchParams);

        if (searchValue.trim()) {
            params.set('q', searchValue.trim());
            params.set('page', '1');
        } else {
            params.delete('q');
            params.delete('page');
        }

        router.push(`${reportPath}?${params.toString()}`);
    };

    return (
        <form className={styles.searchForm} onSubmit={handleSubmit}>
            <input
                type="text"
                name="q"
                placeholder="BUSCAR SOCIO..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className={styles.searchInput}
                autoComplete="off"
            />
            <button type="submit" className={styles.searchButton}>BUSCAR</button>
            {currentSearch && (
                <Link href={reportPath} className={styles.clearLink}>
                    (X) Borrar filtro
                </Link>
            )}
        </form>
    );
}
