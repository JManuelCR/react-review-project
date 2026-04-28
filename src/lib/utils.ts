import { cache } from "react";

async function getData() {
  const url: string | undefined = "https://jsonplaceholder.typicode.com/posts";

  try {
    const res = await fetch(url);
    if (!res.ok) {
      throw new Error(`Response status: ${res.status}`);
    }
    const result = await res.json();
    console.log(result);
    return result;
  } catch (e) {
    if (e instanceof Error) console.error(e.message);
  }
}

getData();
/**
 * 📋 Ejercicio de Simulación: El Bug del Log Fantasma
 * Trabajas en el sistema de gestión de expertos. Un reporte de soporte indica que el sistema está llenando la base de datos con "logs de actividad" para usuarios que no existen. Esto ocurre cuando un administrador intenta consultar un perfil con un ID equivocado. El sistema muestra un error al administrador, pero internamente registra que "El usuario realizó una acción".
 */
//Codigo actual
/**
 * Function to view   user profile information
 * @param userId
 * @returns
 */
async function viewUserProfile(userId) {
  // Simulación de GET a la API de Usuarios
  const user = await fetch(
    `https://api.expert-platform.com/users/${userId}`,
  ).then((res) => res.json());

  // Simulación de POST para registrar la actividad
  const logData = { event: "Profile View", timestamp: new Date() };
  await fetch(`https://api.expert-platform.com/logs`, {
    method: "POST",
    body: JSON.stringify(logData),
  });

  return user;
}
/**
 * Propuesta de solution
 * @param userId
 * @returns
 */
async function viewUserProfileSolution1(userId) {
  // Simulation de GET a la API de usuries
  try {
    const user = await fetch(
      `https://api.expert-platform.com/users/${userId}`,
    ).then((res) => {
      if (res.status === 404) throw new Error(`UserNotfound`);
      return res.json();
    });
    // Simulación de POST para registrar la actividad
    try {
      const logData = { event: "Profile View", timestamp: new Date() };
      await fetch(`https://api.expert-platform.com/logs`, {
        method: "POST",
        body: JSON.stringify(logData),
      });
    } catch (e) {
      if (e instanceof Error)
        console.log(`Response log registration error: ${e.message}`);
    }

    return user;
  } catch (e) {
    if (e instanceof Error)
      console.error(`Response user profile error found: ${e.message}`);
  }
}

/**
 * Solucion optimizada
 */

/**
 * Helper para validar respuestas de fetch (Reutilizable)
 * @param response
 * @returns
 */
const handlerResponse = async (response: Response) => {
  if (!response.ok) throw new Error(`HTTP Error : ${response.status}`);
  return response.json();
};

/**
 * 2. Efecto secundario (Side Effect) disparado solo si el paso 1 fue exitoso
 * No usamos 'await' aquí si no queremos bloquear el retorno del usuario,
 * o lo envolvemos en su propio catch silencioso para no romper el flujo principal.
 * @returns
 */
async function viewUserProfileSolution2() {
  const user = await fetch(
    `https://api.expert-platform.com/users/${userId}`,
  ).then(handlerResponse);
  trackActivity("Profile View").catch((e) =>
    console.warn("Silent Log Error: ", e.message),
  );
  return user;
}

/**
 * Lógica de log extraída para limpieza
 */
async function trackActivity(event: string) {
  const logData = { event, timestamp: new Date() };
  const res = await fetch(`https://api.expert-platform.com/logs`, {
    method: "POST",
    body: JSON.stringify(logData),
  });
  if (!res.ok) throw new Error("log failed");
}

/**
  * 1. Comunicación para el Product Manager (Enfoque en Valor)
"Identificamos y corregimos un comportamiento inesperado donde el sistema generaba registros de actividad para usuarios inexistentes. Esto no solo causaba inconsistencia en nuestras métricas de uso, sino que generaba un gasto innecesario de almacenamiento en la base de datos. Con esta mejora, garantizamos que los datos de auditoría sean 100% precisos y reducimos el ruido en los reportes de actividad."
  */

/**
 * 2. Comunicación para el Senior Engineer (Enfoque en Arquitectura)
"Se refactorizó el flujo de la función viewUserProfile para manejar la asincronía de forma robusta. Implementamos una validación defensiva sobre el status HTTP de la API de usuarios; ahora, si el recurso no es encontrado (404), lanzamos una excepción controlada que aborta el proceso de logging. Además, aislamos la persistencia del log en un bloque try/catch independiente para asegurar que un fallo en el servicio de telemetría no afecte la disponibilidad del perfil para el usuario final (Graceful Degradation)."
 */

/**
 * Ejerico de practica 2
 * (The Guard Clause)
 * Escenario: Tienes una función que procesa pagos de expertos. El código actual falla silenciosamente cuando los datos son inválidos o el monto es negativo.
 * Tu Reto:
 *
 * Refactoriza usando Guard Clauses (retornos tempranos) para evitar anidación.
 *
 * Si amount es menor o igual a 0, debe lanzar un error: Error("Invalid Amount").
 *
 * Si el objeto expert es null o no tiene id, debe lanzar: Error("Invalid Expert").
 *
 */

// Código a arreglar
function processPayment(expert, amount) {
  if (!expert && !expert.id) throw new Error(`Invalid Expert`);
  if (amount <= 0) throw new Error(`Invalid Amount`);
  return { id: expert.id, status: "SUCCESS" };
}

/**
 * Comunicación para el Product Manager
 * Se optimizó el módulo de pagos para evitar la creación de transacciones huérfanas. Anteriormente, el sistema permitía procesar datos incompletos, lo que generaba registros 'pendientes' que nunca se resolvían. Ahora, el sistema valida la información al inicio, asegurando la integridad de los reportes financieros

/**
 * Comunicación para el Senior Engineer (Enfoque en Arquitectura)
 * Se aplicó el patrón de Guard Clauses para eliminar la anidación innecesaria y mejorar la legibilidad. Se sustituyó el manejo de estado por excepciones explícitas ante datos de entrada inválidos, previniendo efectos secundarios en la base de datos y asegurando que solo las transacciones válidas alcancen el estado de SUCCESS
 */

/**
 * Ejercicio 2: Nivel Medio (The Async Chain)
Escenario: El sistema debe obtener los datos de un experto y luego sus certificaciones. Si el experto no tiene certificaciones, la API de certificaciones devuelve un 404, pero el sistema actual lo trata como un error crítico del servidor.
* Tu Reto:
*
* Maneja el error 404 de la API de certificaciones para que, en lugar de fallar, devuelva un arreglo vacío [].
* 
* Si la API de /experts/${id} devuelve 404, lanza un error personalizado ExpertNotFound.
* 
* Asegúrate de que el fallo de la segunda API (certificaciones) no detenga el proceso si el experto sí existe.
 */

// Código a arreglar

async function getExpertFullData(id) {
  const expert = await fetch(`/experts/${id}`).then((r) => r.json());
  const certs = await fetch(`/experts/${id}/certs`).then((r) => r.json());

  return { ...expert, certifications: certs };
}

// Solución propuesta
const handlerResponseExpert = async (response: Response) => {
  if (!response.ok) throw new Error(`ExpertNotFound`);
  return response.json();
};

async function getcertifications(id) {
  // requiere tener la misma ligica que handlerResponse expert ya que  nunca se entra al catch porque 404 no solo devuelve un ok: false
  const certs = await fetch(`/experts/${id}/certs`)
    .then((r) => r.json())
    .catch((e) => (e instanceof Error ? [] : e.message));
  return Boolean(Array.isArray(certs)) && certs.length > 0 ? certs : [];
}

async function getExpertFullData(id) {
  const expert = await fetch(`/experts/${id}`).then(handlerResponseExpert);
  const certs = await getcertifications(id);

  return { ...expert, certifications: certs };
}

/**
 * Comunicación para el Product Manager
 * Se optimizó el módulo de obtención de datos y certificaciones del usuario. Anteriormente lemódulo generaba un error al momento de obtener las certificaciones del usuario. al no encontrar certificaciones para el usuario interrumpia el funcionamiento critico del fujo interrumpiendo al respuesta de los datos personales del usuario. Se agregaron validaciones para los usuarios que no tiene certificaciones y se regresa una respuesta con la información del usuario y el listado de certificaciones vacio, entregando asi una respuesta de información critica del usuario.

/**
 * Comunicación para el Senior Engineer (Enfoque en Arquitectura)
 * Se aplicó el ricncipo divide y vencerás, aplicando funciones que getionan por separado las respuetas de laspeticiones de la informacion del perfil del usuario como flujo pricipal para truncando la respuesta del módulo si la informacion del usuario no se obtiene de manera adecuada. Se getiona la petición de las certificaciones del usuario mediante una funcion asyncrona que retorna un array vacio de certificaciones en caso de no tener una certificacion registrada
 */

// respuesta a nivel senior promise.all sin ejecutar las peticiones de forma secuencial

async function getExpertFullDataSrLevel(id) {
  try {
    const [exptRes, certRes] = await Promise.all([
      fetch(`/experts/${id}`),
      fetch(`/experts/${id}/certs`),
    ]);

    if (!exptRes.ok) throw new Error(`ExpertNotFound`);

    const expert = await exptRes.json();
    const certifications = certRes.status === 404 ? [] : certRes.json();

    return { ...expert, certifications };
  } catch (e) {
    if (e instanceof Error) {
      console.error(`[DataFetchError]: ${e.message}`);
      throw e;
    }
  }
}

/**
 * Comunicación para el Product Manager
 * Corregimos un fallo que impedía visualizar perfiles de expertos si estos no contaban con certificaciones cargadas. Ahora el sistema distingue entre información crítica (datos del experto) e información opcional (certificaciones), garantizando que el usuario siempre vea el perfil, incluso si la lista de certificados está vacía.

/**
 * Comunicación para el Senior Engineer (Enfoque en Arquitectura)
 * Se implementó una estrategia de concurrencia mediante Promise.all para reducir el tiempo de respuesta (latencia). Se desacopló la lógica de validación para tratar el error 404 de certificaciones como un estado válido (Empty Set), asegurando la resiliencia del endpoint principal sin comprometer la integridad de los datos obligatorios del perfil.
 */

/**
 * Ejercicio 3: Nivel Difícil (The Race Condition & Integrity)
Escenario: Un proceso de actualización de perfil guarda datos en dos lugares: un caché de Redis (rápido) y una base de datos SQL (lenta). Si la actualización de la DB falla, el caché queda con datos corruptos (desincronizados).
* Tu Reto:
* Implementa una lógica de Rollback: Si la actualización de la base de datos falla, debes eliminar la entrada del caché o restaurar el valor anterior para mantener la integridad.

* Paralelismo Seguro: Intenta ejecutar ambas operaciones, pero si la DB falla, el resultado final debe ser un error.

* Comunicación: En los comentarios del código, explica cómo evitarías que una petición de lectura (GET) obtenga datos viejos mientras esta actualización está en curso.
 */

// Código a arreglar

async function updateProfile(userId, newData) {
  // Actualiza cache primero para velocidad
  await cache.set(`user:${userId}`, newData);

  // Actualiza DB después
  await db.users.update(userId, newData);

  return { success: true };
}

// Propuesta de solución
async function updateProfile(userId, newData) {
  // Acierto → obtenemos la data que la cache preserva dle usuario par aun posible rollback
  const user = await cache.get(`user:${userId}`);

  try {
    //2. Actualizamos la base de datos primer0 ('es la fuente de la verdad')
    // En  sistemas de alta integridad, la DB manda
    await db.users.update(userId, newData);

    // Si la DB tiene exito entonces actualizamos la cache
    await cache.set(`user: ${userId}`, newData);
    return { success: true };
  } catch (e) {
    // Mecanismo de rollback:
    // Si la Db falló  despues de intentar tocar el cache (o si se invierte el orde)
    // nos aseguramos que la cache vuelva a la fuente d ela verdad
    if (user) {
      await cache.set(`user:${userId}`, user);
    }
    if (e instanceof Error) {
      console.error(
        `[IntegrityError] Rollback ejecutado para el usuario ${userId}`,
      );
      throw new Error("Update failed: Database integrity preserved.");
    }
  }
}

/**
 * Product Manager
"Implementamos un mecanismo de protección de datos en el proceso de actualización. Ahora, si ocurre un fallo técnico al guardar la información en la base de datos principal, el sistema revierte automáticamente cualquier cambio temporal, asegurando que el usuario nunca vea información incorrecta o 'fantasma'. Esto elimina errores de visualización y reportes de datos inconsistentes."
 */

/**
 * Senior Engineer
"Se implementó un patrón de Compensating Transaction para garantizar la integridad entre Redis y SQL. Se descartó el uso de Promise.all para evitar condiciones de carrera (race conditions) y asegurar una secuencia lógica donde la persistencia manda sobre el caché. En caso de excepción, el sistema ejecuta un Rollback del estado en memoria, mitigando el riesgo de lecturas sucias (dirty reads) durante fallos parciales del sistema.
 */

/**
 * Hitting an external API to check for compromised accounts (50 minute time limit)
 *
 * Set de Entrenamiento 1: Account Audit (Nivel Medio)
 * Tiempo sugerido: 45 - 50 minutos.
 * Conceptos: fetch, Set, filter, string manipulation.
 *
 * El Escenario:
 * Trabajas en el equipo de seguridad. Tienes una lista de usuarios de la empresa y debes consultar una API de "Brechas de Seguridad" para identificar quién debe cambiar su contraseña inmediatamente.
 *
 * Tu Tarea:
 * Crea una función auditSecurity(users, apiEndpoint).
 *
 * Consume el apiEndpoint (GET). La API devuelve un array de strings con emails comprometidos: ["email1@site.com", "email2@site.com", ...].
 *
 * Compara la lista de la API con tu array users (Objetos con { id, email, department }).
 *
 * Requisitos:
 *
 * La comparación NO debe ser sensible a mayúsculas/minúsculas.
 *
 * Debes eliminar espacios en blanco de los emails.
 *
 * Retorna un array de objetos solo con los IDs de los usuarios afectados y un mensaje de advertencia.
 */

//Datos de prueba
const users = [
  { id: 101, email: " ADMIN@company.com ", department: "IT" },
  { id: 102, email: "user@company.com", department: "Sales" },
  { id: 103, email: "hr@company.com", department: "HR" },
];
// API Return: ["admin@company.com", "extern@gmail.com"]
// Expected Return: [{ id: 101, status: "CHANGE_PASSWORD_REQUIRED" }]

async function auditSecurity(users, apiEndpoint) {
  try {
    // 1. Obtencion de los datos
    const response = await fetch(apiEndpoint);

    if (!response.ok) throw new Error(`API Error: ${response.status}`);

    const comprimisedEmailsRaw = await response.json();

    // 2. normalizacion de los datos de la API(Limpieza y optimizacion)
    // Implemantamos un Set para busquedad O(1) y en lugar de O(n)

    const compromisedSet = new Set(
      comprimisedEmailsRaw.map((email) => {
        const emailregex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/
        return emailregex.test(email) ?
        email.trim().toLowerCase()
        : null
      }),
    );

    // 3. Filtrado dy transformación de  usuarios locales
    return users
      .filter((user) => {
        if (!user.email) return false;

        const normalizedUserEmail = user.email.trim().toLowerCase();
        return compromisedSet.has(normalizedUserEmail);
      })
      .map((user) => ({
        id: user.id,
        stastus: "CHANGE_PASSWORD_REQUIRED",
      }));
  } catch (error) {
    // 4. Manejo de errores (gracefull failure)
    if (error instanceof Error)
      console.error("Security Audit Failed: ", error.message);
    return [];
  }
}

/**
* 1. Complejidad Algorítmica (Big O)Tu análisis es correcto, pero hay que ser precisos con el "total".Con Array (.includes o find): Si por cada uno de los 10,000 expertos buscas en un array de 5,000 correos, la complejidad es $O(n \times m)$. En el peor de los casos, harías 50 millones de comparaciones.Con Set: Crear el Set cuesta $O(m)$ y buscar en él cuesta $O(1)$. Por lo tanto, la complejidad total baja a $O(n + m)$, que serían apenas 15,000 operaciones. La diferencia en rendimiento es abismal

* 2. Inmutabilidad (Corrección Importante)Aquí hubo una pequeña confusión técnica en tu respuesta:Realidad: Tanto .map() como .filter() SÍ crean arrays nuevos. No usan la misma "pila" o espacio de memoria del original.Por qué es bueno: En React/Angular, la inmutabilidad es clave para que el framework detecte que los datos cambiaron (comparación por referencia). Si modificaras el array original (mutación), el framework podría no enterarse de que debe repintar la UI.Tu argumento Senior: "Usamos map/filter para seguir un patrón funcional inmutable, asegurando que el estado original no se vea afectado y facilitando la detección de cambios en el framework UI."

* 3. Robustez (Análisis de tu código)Tu implementación con Regex es buena para validar, pero tiene un peligro: el null.Si tu Set contiene un null porque el regex falló, y un usuario tiene email: null, compromisedSet.has(null) devolverá true.Mejora de Robustez:JavaScriptconst compromisedSet = new Set(
  comprimisedEmailsRaw
    .filter(email => typeof email === 'string' && email.includes('@')) // Filtro rápido
    .map(email => email.trim().toLowerCase())
);
* 4. Seguridad¡Correcto! Pero añade esto para sonar más experto:HTTPS: Indispensable para cifrar los datos en tránsito.CORS: Configurar el servidor para que solo acepte peticiones desde el dominio oficial de la app.Sanitización: No confiar ciegamente en que lo que viene de la API es texto seguro (evitar XSS si esos datos se van a pintar en el HTML).
*/

/**
 * Set de Entrenamiento 2: Expert Availability & AI Matcher (Nivel Difícil)
* Tiempo sugerido: 50 minutos.
* Conceptos: fetch con POST, reduce, sorting, error handling.
* 
* El Escenario:
* El cliente (Andela) necesita un motor que asigne expertos de AI a proyectos. Debes enviar una lista de IDs a una API para verificar su disponibilidad actual y calcular un "Score" de compatibilidad.
* 
* Tu Tarea:
* Crea una función matchExperts(expertIds, config).
* 
* Haz un POST a config.availabilityUrl. El body debe ser { ids: expertIds }.
* 
* La API devuelve un objeto donde las llaves son los IDs y el valor es un booleano: {"101": true, "102": false}.
* 
* Cruza esto con la lista local de expertProfiles (proporcionada en el entorno).
* 
* Requisitos:
* 
* Solo incluye expertos que estén disponibles (true).
* 
* Calcula un score: años_experiencia * 10.
* 
* Ordena el resultado final por score de mayor a menor.
* 
* Si la API falla (500), retorna un array vacío y haz un console.error.
 */

// Estructura de codigo para practcar
/**
 * Debes completar esta función
 * @param {Array} expertIds - IDs de expertos a verificar
 * @param {Object} config - Contiene las URLs de las APIs
 */
async function matchExperts(expertIds, config) {
  // 1. POST request usando fetch
  // 2. Transformación de datos
  // 3. Ordenamiento (Sort)
}


// Solucion

async function matchExperts(expertIds, config) {
    try{
            const resposne = await fetch('config.availabilityUrl', {
        method: 'POST',
        body: JSON.stringify(expertIds)
    });

    if(!resposne.ok) throw new Error(`API Error: ${resposne.status}`)

    const userScore = await resposne.json();

    return expertIds
    .filter(user => {
        return userScore[user.id]
    })
    .map(expert => ({
        ...expert,
        score: expert.años_experiencia * 10
    }))
    .sort((a,b) => b.score - a.score)
    }catch(error){
        if(error instanceof Error)
            console.error(`Score stimation proeces failed`, error.message);
        return [];        
    }

}

