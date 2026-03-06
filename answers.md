1. Explique la diferencia entre Middleware, Guard, Interceptor y Pipe en NestJS.

Middleware: Es el primero en ejecutarse. Actúa a nivel de Express/Fastify. Es ideal para ejecutar código genérico antes del enrutamiento, como registro de logs, parseo de headers, o manipulación cruda del objeto Request/Response. No tiene contexto sobre el controlador que se va a ejecutar.
Guard: Su única responsabilidad es determinar si una petición debe ser manejada por el controlador o no (retorna un booleano). Es el mecanismo oficial y recomendado para manejar la autenticación y autorización, ya que tiene acceso al contexto de ejecución (sabe qué controlador y método se van a ejecutar).
Interceptor: Es el más poderoso y flexible. Permite interceptar el flujo antes y después de la ejecución del controlador. Se usa para mutar o transformar la respuesta, extender la lógica (como añadir caché o medir tiempos de ejecución) o manejar transformaciones de errores globales.
Pipe: Se ejecuta justo antes del controlador y opera sobre los argumentos de la petición. Tiene dos usos principales: Transformación (convertir un string a un entero, por ejemplo) y Validación (evaluar el payload contra un DTO usando herramientas como class-validator; si falla, lanza una excepción antes de que el controlador llegue a ejecutarse).

2. ¿Cómo implementaría autorización basada en roles?
Utilizaría una combinación de Decoradores personalizados y Guards:
Priermo crear un Decorador Personalizado (@Roles), esto permite adjuntar metadatos de los roles permitidos directamente en los controladores o métodos (ej. @Roles('ADMIN', 'MANAGER')).

Despues implementar un RolesGuard, con este Guard implementará la interfaz CanActivate.

Luego uso de Reflector, dentro del Guard, usaría la clase Reflector proporcionada por NestJS para leer los metadatos de los roles requeridos para esa ruta específica.

Y finalmente validación, Es decir el Guard extraerá el usuario de la petición (que previamente debió ser inyectado por un AuthGuard, por ejemplo, validando un JWT) e interceptará los roles del usuario con los roles requeridos por el decorador. Si coinciden, retorna true; si no, lanza un ForbiddenException.

3. ¿Qué problemas aparecen cuando un backend crece mucho y cómo NestJS ayuda a
resolverlos?
A medida que una aplicación crece, suele aparecer el "código espagueti", es decir, que se van acoplando componentes, dependencias, entre otras cosas, por lo que es muy complejo despues hacer tests unitarios o simplemente editar un segmento.

Soluciones que aporta NestJS:

Arquitectura Modular: NestJS obliga a dividir el código en Módulos (@Module). Esto encapsula dominios y hace que la aplicación sea predecible y escalable.

Inyección de Dependencias (DI): Es el corazón del framework. Al inyectar dependencias en lugar de instanciarlas directamente, promueve un bajo acoplamiento y facilita enormemente el testing (permitiendo mockear dependencias fácilmente).

Estructura Opinionada: Al proveer patrones de diseño claros e interfaces estandarizadas, reduce la fricción y las discusiones arquitectónicas en equipos grandes; todos saben dónde va un controlador, un servicio o un middleware.

4. ¿Cómo manejaría configuración por ambiente (development, staging, production)?
El enfoque estándar y más robusto es utilizar el paquete oficial @nestjs/config.

Variables de Entorno: Tendría archivos .env separados (.env.development, .env.production) cargados dinámicamente según la variable global NODE_ENV. En producción, estas variables suelen inyectarse directamente en el contenedor o servidor, no mediante el archivo.

Validación Fuerte: Es crítico usar herramientas como Joi, Zod o class-validator dentro de la configuración de ConfigModule. Esto asegura que si falta una variable esencial (como la URL de la base de datos o el secreto del JWT), la aplicación lance un error y no arranque, evitando fallos silenciosos.

Inyección con ConfigService: En lugar de acceder a process.env directamente en el código (lo cual es una mala práctica), inyectaría ConfigService en los componentes que lo necesiten para obtener las variables de forma segura y tipada.

5. ¿Cómo evitaría que dos usuarios compren el último producto disponible al mismo tiempo?
Para evitar que dos usuarios compren el último producto, la solución debe manejarse a nivel de base de datos usando Transacciones y Estrategias de Bloqueo.

Pessimistic Locking (Bloqueo Pesimista): Dentro de una transacción en la base de datos (por ejemplo, PostgreSQL), al leer el producto usaría una cláusula como SELECT ... FOR UPDATE. Esto bloquea la fila del producto a nivel de base de datos. Si el usuario A y B intentan comprar a la vez, el usuario A obtiene el bloqueo, verifica el stock, descuenta y hace el commit. El usuario B se queda esperando hasta que A termine; cuando B lee la fila, el stock ya es cero y la compra es rechazada.

Optimistic Locking (Bloqueo Optimista): Se añade una columna de versión en la tabla de productos. Ambos leen el stock y la versión (ej. v1). Al intentar actualizar, la consulta exige que la versión siga siendo v1 (UPDATE ... WHERE version = 1). El que llegue primero actualizará la versión a v2. El segundo fallará porque la versión ya cambió, y la aplicación puede devolver un error al usuario indicando que el producto ya no está disponible.

parte 2

1. Identifique al menos 5 problemas de arquitectura o diseño.

Falta absoluta de tipado (Ausencia de TypeScript): Los métodos create(order) y updateStatus(id, status)  no definen los tipos de sus parámetros ni de sus retornos. Esto anula el principal beneficio de TypeScript en NestJS, permitiendo la entrada de cualquier tipo de dato.

Persistencia en memoria volátil: El estado de la aplicación se guarda en un array en memoria (private orders = []). Si el contenedor o el servidor de Node.js se reinicia, todos los datos de las órdenes se pierden de inmediato.

Manejo de errores inexistente (Riesgo de Crash): En el método updateStatus , se busca una orden con find(). Si la orden no existe, order será undefined. La siguiente línea (order.status = status)  lanzará una excepción no controlada (TypeError: Cannot set properties of undefined), lo que resultará en un error 500 y podría botar el proceso si no hay un filtro de excepciones global.

Ausencia de validación y DTOs: El método create inserta directamente el objeto order recibido en el array. Un cliente malicioso podría enviar un JSON con propiedades no deseadas (ej. {"id": 1, "status": "DELIVERED", "isPaid": true}) y el servicio lo aceptaría sin rechistar.

Acoplamiento de responsabilidades: El servicio está actuando como su propia base de datos. Un Service debería contener la lógica de negocio y delegar el acceso a datos a un patrón Repositorio, un DAO o un ORM, pero no manejar directamente la estructura de almacenamiento.

Operaciones Síncronas: Los métodos devuelven los valores directamente. En un entorno real, las operaciones de base de datos son asíncronas, por lo que el servicio debería retornar Promesas

2. Explique cómo refactorizaría esta implementación en un proyecto real de NestJS.

Para llevar este servicio a un estándar de producción, aplicaría los siguientes cambios:


Inyectar un Repositorio (Patrón Data Mapper o Active Record): Eliminaría el array en memoria  e inyectaría un repositorio de un ORM como Prisma o TypeORM (ej. @InjectRepository(Order)) a través del constructor del servicio.

Implementar Data Transfer Objects (DTOs): Crearía clases como CreateOrderDto y UpdateOrderStatusDto. Usaría class-validator y class-transformer en estas clases para asegurar que la data entrante cumpla con las reglas de negocio antes de tocar el servicio.

Añadir tipado estricto: Definiría interfaces o entidades para la Order y tiparía los argumentos y los valores de retorno de todos los métodos usando Promesas (ej. async create(createOrderDto: CreateOrderDto): Promise<Order>).


Manejo proactivo de excepciones: En el método de actualización, validaría si la entidad existe en la base de datos. Si la consulta devuelve null, lanzaría una excepción HTTP nativa de NestJS (throw new NotFoundException('Order not found')) para que el cliente reciba un código 404 correcto.