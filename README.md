# FisioLife-QA | Pruebas automatizadas de caja negra

Proyecto independiente de FisioLife / Pelvi Center. Automatiza Chromium con Playwright usando la interfaz pública de la aplicación. No importa módulos de Angular/Express, no usa endpoints internos, no lee ni modifica MySQL directamente y no simula respuestas del servidor. Los localizadores se diseñaron a partir de los formularios disponibles del repositorio FisioLife, rama main, el 9 de diciembre de 2026. Durante la ejecución solo se observa y manipula el navegador.

## 1. Antes de empezar (Windows)

- Node.js 22.12+ y npm instalados; Internet para instalar Playwright y Chromium.
- FisioLife iniciado en sus terminales habituales (backend y frontend). URL por defecto: http://localhost:4200. Se puede cambiar a otro puerto local en `.env`.
- Para autenticación y pruebas completas: crea una cuenta administradora exclusiva de QA y asegúrate de que el backend de esa instancia apunta a una base separada `fisiolife_test` con esquema actualizado y únicamente datos ficticios. No reutilices una cuenta o una base clínica real. Si Angular apunta a otro puerto de API, configura la aplicación QA antes de ejecutar la suite.
- El paquete no prepara la base ni inicia FisioLife: prueba la instancia ya desplegada, como solicitaste. El nombre de la base no puede verificarse desde una prueba estrictamente de caja negra. La confirmación es manual y obligatoria.

## 2. Instalar

Descomprime el ZIP en una carpeta independiente (no dentro del frontend/backend de FisioLife). Abre PowerShell allí:

```powershell
npm install
npx playwright install chromium
Copy-Item .env.example .env
notepad .env
```

También puedes ejecutar `./instalar.cmd` (en PowerShell, `.\instalar.cmd`) para instalar y crear `.env` si no existe. No sobrescribe un `.env` ya configurado.

En el archivo `.env`, establece `QA_URL`, `QA_EMAIL`, `QA_PASSWORD`. Cambia `QA_CONFIRM_TEST_DB=SI` únicamente después de verificar el entorno aislado. Usa una contraseña ficticia segura y no subas `.env` a GitHub. Los informes, capturas y trazas pueden contener los datos y credenciales de QA; no los publiques ni uses datos reales. Si la contraseña contiene `#`, espacios o caracteres especiales, enciérrala entre comillas en `.env` según dotenv.

## 3. Ejecutar

| Comando | Alcance |
|---|---|
| `npm run test:public -- --headed` | 11 casos sin credenciales: login y acceso anónimo a rutas protegidas. |
| `npm run test:read -- --headed` | Casos públicos y autenticados sin alta/edición/eliminación intencional; exige confirmación QA. |
| `npm run test:headed` | Suite completa con navegador visible. |
| `npm test` | Suite completa en segundo plano, ideal para Jenkins. |
| `npm run test:write` | Casos de modificación de datos, incluidos escenarios IA opcionales. |
| `npm run test:ui` | Interfaz interactiva de Playwright. |
| `npm run test:list` | Listado de escenarios, sin ejecutar navegador. |
| `npm run report` | Abrir reporte HTML de la última ejecución. |
| `npx playwright test tests/07-citas.spec.js --headed` | Ejecutar solo un módulo. |
| `npx playwright test -g CP-048 --headed` | Ejecutar un caso específico. |

Para ver más despacio las acciones, pon `QA_SLOWMO=250` en `.env`. El reporte puede mostrar fallos reales del sistema: no es un error del automatizador necesariamente. El proceso devuelve código distinto de cero si falla un caso.

## 4. Resultados y evidencia

- `playwright-report/index.html`: panel HTML con totales, tiempos, pasos y fallos. Abre con `npm run report` (no directamente con file:// si las trazas no cargan).
- `test-results/junit.xml`: reporte JUnit para Jenkins.
- `test-results/results.json`: resultados estructurados.
- `test-results/artifacts/`: capturas, videos y trazas de casos fallidos; se conservan por ejecución en Jenkins.
- `docs/matriz-casos.csv`: inventario de escenarios y clasificación. No contiene resultados inventados.

La suite usa un solo trabajador, contextos aislados por prueba y nombres aleatorios con prefijo QA. Cada caso de escritura crea sus propios datos a través de la interfaz para no depender de un caso previo. Los casos de eliminación apuntan exclusivamente al registro creado por ese caso. Se dejan datos sintéticos en el entorno QA (en particular, evoluciones y sus dependencias); no se intenta borrarlos por SQL ni eliminarlos indiscriminadamente. Restaura una copia vacía/fixture QA mediante tu procedimiento administrativo entre campañas si quieres evitar acumulación. No uses ese procedimiento sobre una base real.

Los casos CP-048 (colisión de horario) y CP-057 (sesión duplicada) expresan criterios de aceptación de calidad; si la aplicación permite el duplicado, el fallo es evidencia de una posible incidencia a contrastar con tus requisitos. CP-064 solo se ejecuta si `QA_RUN_AI=SI` y Ollama está disponible, usa una consulta ficticia y comprueba que haya respuesta, no que esta sea clínicamente correcta. No se requiere Ollama para los demás casos.

## 5. Jenkins

Crea un nuevo repositorio privado para este paquete (ej. `FisioLife-QA`), sin `.env`, `node_modules` ni reportes. Después de `npm install`, incluye el `package-lock.json` generado para reproducibilidad. Ejemplo desde esta carpeta:

```powershell
git init -b main
git add .
git status
git commit -m "Pruebas de caja negra FisioLife"
git remote add origin URL_DE_TU_NUEVO_REPOSITORIO
git push -u origin main
```

En Jenkins local, usa el agente Windows y la instalación de NodeJS `Node22`. Plugins: Pipeline, Git, NodeJS, Credentials Binding, JUnit y HTML Publisher.

1. Crea tarea Pipeline `FisioLife-QA`, distinta del pipeline actual de FisioLife.
2. Pipeline script from SCM → Git → repositorio nuevo → rama `*/main` → Script Path `Jenkinsfile`.
3. Agrega credencial tipo Username with password ID `fisiolife-qa-login`, con el correo y contraseña del administrador QA. Si solo vas a ejecutar los casos públicos, no hace falta esta credencial.
4. Ejecuta una vez para registrar parámetros. Luego usa Build with Parameters: `QA_URL`, `FULL_QA` (solo cuando la instancia es segura) y `RUN_AI` opcional. Sin FULL_QA se ejecutan únicamente casos públicos. Consulta `Test Result`, `Caja negra - FisioLife` y artefactos en cada build. Si el HTML se muestra incompleto por las restricciones de contenido de Jenkins, descarga los artefactos y usa `npm run report` localmente; no desactives la seguridad global del servidor.
5. Para automatizar después de FisioLife-CI, configura el disparador de proyecto anterior en este job (si está disponible) o añade al `post { success { ... } }` del Jenkinsfile del proyecto FisioLife una llamada al job QA. El nombre interno del job debe coincidir. Ejemplo SOLO si el CI ya ha desplegado la versión exacta en una instancia QA exclusiva:

```groovy
build job: 'FisioLife-QA', wait: true, propagate: true,
    parameters: [string(name: 'QA_URL', value: 'http://localhost:4201'),
                 booleanParam(name: 'FULL_QA', value: true),
                 booleanParam(name: 'RUN_AI', value: false)]
```

No habilites ambos disparadores a la vez si quieres evitar ejecuciones duplicadas. El Jenkinsfile incluido no arranca ni despliega FisioLife: si tu CI todavía no levanta la versión recién compilada, el QA podría probar una instancia antigua. Automatizar el despliegue de esa versión es un paso aparte. `localhost` se refiere al agente donde corre Jenkins, no a otro equipo. El modo de navegador en segundo plano evita problemas de escritorio del servicio Windows.

## 6. Alcance y limitaciones

64 escenarios declarados (63 normalmente ejecutables con la configuración completa y 1 opcional para IA). Cubren autenticación, control de acceso anónimo, navegación, panel, pacientes, especialidades, profesionales, citas, tratamientos, evoluciones y asistente IA. No se cubren todos los requisitos posibles, permisos específicos de cada rol con cuentas reales de QA, carga, seguridad avanzada ni exactitud médica de IA. Serenity/JS no se instala en esta primera entrega: Playwright HTML y JUnit ofrecen reportes funcionales desde el inicio. El paquete fue revisado estáticamente, pero no ejecutado contra tu localhost: los selectores y supuestos pueden requerir ajustes si tu versión local difiere de la revisada. La instalación de npm debe realizarse en tu equipo; no se incluye node_modules ni un lockfile no verificado.

Fuente de los formularios de referencia: https://github.com/danielb451/FisioLife/tree/main/frontend/src/app/pages
