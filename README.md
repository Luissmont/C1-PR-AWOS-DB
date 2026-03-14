RECUPERACIÓN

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




----------Verificación de Seguridad y Privilegios--> Rol app
De acuerdo con los requisitos de seguridad establecidos , la aplicación no utiliza el superusuario postgres para realizar consultas. En su lugar, utiliza un rol limitado llamado app, el cual tiene permisos estrictamente de lectura (SELECT) y únicamente sobre las VIEWS del sistema.

Para verificar que esta restricción está activa y funcionando correctamente se hace de la siguiente manera:

Paso 1: Acceder al contenedor de la base de datos
Desde  terminal se ejecuta el siguiente comando para entrar a la consola de PostgreSQL:

Bash
docker exec -it library_postgres_container psql -U postgres -d library_db

Paso 2: Intentar acceso no autorizado a una tabla
Una vez dentro de psql hay que cambiar la identidad al rol app e intente realizar un SELECT directamente sobre una tabla base (por ejemplo, members):

SQL
-- Cambiar al rol limitado
SET ROLE app;

-- Intentar leer una tabla protegida
SELECT * FROM members;
Resultado esperado:

ERROR: permission denied for table members


(Esto confirma que el usuario no tiene acceso a los datos crudos del sistema).

Paso 3: Verificar acceso autorizado a las vistas
Ahora si se intenta consultar una de las vistas desarrolladas para los reportes:

SQL
-- Intentar leer una VIEW autorizada
SELECT * FROM vw_member_activity LIMIT 5;
Resultado esperado:

Se muestran los registros correctamente, demostrando que el rol app solo puede consumir información procesada a través de las capas de abstracción (VIEWS).

