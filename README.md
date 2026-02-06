EXPLAIN (USO DE INDICES)

Optimización 
Para garantizar la escalabilidad de la plataforma, se han definido índices en las columnas de mayor frecuencia de filtrado (title, author, due_at). A continuación, se presenta la evidencia de la ejecución de consultas y su plan de ejecución.

Dado que el dataset actual de prueba es pequeño (menor a 100 registros), el optimizador de PostgreSQL opta por un Seq Scan (Escaneo Secuencial) por eficiencia de costos de E/S. Los índices están configurados y listos para actuar automáticamente ante el crecimiento  de los datos.

----Búsqueda por Título
Consulta: SELECT * FROM books WHERE title LIKE 'Harry%';

Plaintext
Seq Scan on books  (cost=0.00..1.12 rows=1 width=816) (actual time=0.401..0.424 rows=2 loops=1)
   Filter: ((title)::text ~~ 'Harry%'::text)
   Rows Removed by Filter: 8
 Planning Time: 3.383 ms
 Execution Time: 0.465 ms


-----Filtro por Vencimiento
Consulta: SELECT * FROM loans WHERE due_at < '2026-12-31';

Plaintext
Seq Scan on loans  (cost=0.00..1.11 rows=3 width=24) (actual time=0.021..0.023 rows=9 loops=1)      
   Filter: (due_at < '2026-12-31'::date)
 Planning Time: 0.524 ms
 Execution Time: 0.031 ms