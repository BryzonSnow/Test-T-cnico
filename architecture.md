1. ¿Cómo escalaría esta API para soportar 1000 requests por segundo? 
Para soportar esta carga de manera estable, implementaría múltiples capas de optimización:

Escalamiento Horizontal: Desplegaría la aplicación en múltiples contenedores usando orquestadores como Kubernetes o Amazon ECS, balanceando la carga con un API Gateway o Load Balancer.

Caching: Implementaría una capa de caché con Redis para los endpoints de lectura frecuente (como GET /tasks), aplicando estrategias de invalidación cuando una tarea cambie de estado o se cree una nueva.

Connection Pooling: Utilizaría herramientas como PgBouncer a nivel de base de datos para manejar y reusar conexiones, evitando agotar los recursos de PostgreSQL ante picos altos de concurrencia.

Índices en Base de Datos: Aseguraría la creación de índices B-Tree en las columnas que se usan constantemente para filtrar, como status y priority.

2. ¿Qué cambios haría si el sistema creciera a millones de tareas? 
Al igual que al desarrollar el dashboard para analizar datos de accidentes de tránsito de la región del Biobío, manejar grandes volúmenes de datos exige estructurar bien las consultas y la persistencia:

Paginación por Cursor (Keyset Pagination): Reemplazaría la paginación tradicional de Offset/Limit. El Offset se vuelve extremadamente lento y costoso en tablas de millones de registros, mientras que el Cursor mantiene un rendimiento constante (O(1)).

Particionamiento de Tablas: Dividiría la tabla Task en PostgreSQL físicamente por fecha (ej. particiones mensuales usando createdAt) para agilizar las lecturas y mantenimientos.

Archivado (Cold Storage): Movería las tareas en estado done que tengan mucha antigüedad a una base de datos analítica o almacenamiento en frío (ej. S3), para no penalizar el rendimiento de la tabla transaccional principal (Hot Data).

Read Replicas: Separaría las operaciones de lectura y escritura, dirigiendo el tráfico de los endpoints GET hacia bases de datos de solo lectura.

3. ¿Cómo implementaría autenticación JWT en este sistema? 
Utilizaría el ecosistema oficial y modular del framework:

Módulos Oficiales: Integraría @nestjs/jwt junto con @nestjs/passport y la estrategia passport-jwt.

Estrategia y Guards: Implementaría una JwtStrategy para validar la firma de los tokens en cada petición. Luego, crearía un JwtAuthGuard (extendiendo AuthGuard('jwt')) y lo aplicaría como un decorador global o a nivel de los controladores que requieran protección.

Seguridad del Payload: Mantendría el payload del token ligero (solo el ID del usuario y sus roles).

Ciclo de vida: Configuaría los JWT con un tiempo de expiración corto (ej. 15 minutos) y manejaría la renovación de sesiones mediante Refresh Tokens almacenados de forma segura, preferiblemente en cookies HttpOnly para mitigar ataques XSS.

4. ¿Cómo manejaría procesamiento asincrónico para tareas pesadas? 
Para evitar bloquear el Event Loop principal de Node.js y garantizar que la API siga respondiendo rápido:

Colas de Mensajes (Message Brokers): Implementaría un sistema de colas robusto usando Redis junto al paquete oficial @nestjs/bull (BullMQ), o un broker externo como RabbitMQ.

Patrón Productor-Consumidor: El endpoint principal (Controllers) solo actuaría como productor: recibiría la petición, encolaría el trabajo pesado con su payload correspondiente y devolvería un estado HTTP 202 (Accepted) inmediatamente al cliente.

Workers Aislados: Un microservicio o proceso Worker separado consumiría los eventos de la cola de forma paralela, procesaría la carga pesada y, de ser necesario, actualizaría el estado en la base de datos al finalizar o emitiría un evento (Webhook/WebSocket) para notificar al cliente.