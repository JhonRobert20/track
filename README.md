# Track

Notion local y sencillo: proyectos con **backlog**, **tablero kanban** tipo Jira (arrastrar y soltar) y **páginas** de notas con bloques.

- **Frontend:** React + Vite + dnd-kit (servido con nginx)
- **Backend:** Node + TypeScript + Fastify, con arquitectura hexagonal
- **Base de datos:** PostgreSQL 16 en Docker, con volumen persistente
- **Diseño:** [Figma – Track, Kanban y páginas](https://www.figma.com/design/no87heKHBkTM0mK22Z0Zw3)

## Arrancar

Requiere Docker con Docker Compose.

```bash
cd ~/projects/track
cp .env.example .env      # opcional
docker compose up -d --build
```

Abre <http://localhost:8080> y entra con **admin / admin**.

En el primer arranque se crean los usuarios `admin`, `silvia` y `jhon`, y el proyecto **Nido** con sus épicas, tareas y páginas reales (`backend/src/infrastructure/nido-data.ts`). Las contraseñas de silvia y jhon salen de `SILVIA_PASSWORD` y `JHON_PASSWORD`; si no las defines, se generan al azar y se muestran una vez en `docker compose logs api`.

### Usuarios, épicas y responsables

- Cada tarea puede tener una **épica** (el área de la app: Diario, Pagos…) y un **responsable**. Las dos se ven en la tarjeta y se filtran en el tablero y el backlog. Las épicas nuevas se crean desde el selector del formulario de tarea ("+ Nueva épica…").
- Cada usuario cambia su contraseña desde la barra lateral → **Cambiar contraseña** (mínimo 6 caracteres).
- Las contraseñas provisionales de silvia y jhon están en `credenciales.local.txt` (no se sube a git). Bórralo cuando las hayáis cambiado.
- Si alguien olvida su contraseña:

  ```bash
  docker compose exec -e NEW_PASSWORD='nueva' api npx tsx src/tools/set-password.ts jhon
  ```

- Para volver a cargar los datos reales de Nido (**borra** las tareas, épicas y páginas actuales de Nido; haz antes una copia):

  ```bash
  ./scripts/backup.sh && docker compose exec api npx tsx src/tools/load-nido.ts
  ```

## Datos y copias de seguridad

Los datos viven en el volumen de Docker `track_track_pgdata`, así que **no se pierden** al parar, reiniciar o recrear los contenedores (`docker compose down` y `up`). Los contenedores tienen `restart: unless-stopped`, así que se levantan solos si se caen o si reinicias Docker.

> ⚠️ `docker compose down -v` **borra el volumen** y todos los datos.

```bash
./scripts/backup.sh                                # crea backups/track-AAAAMMDD-HHMMSS.sql
./scripts/restore.sh backups/track-XXXX.sql        # restaura una copia
```

Las copias se guardan en `backups/`, en el disco de WSL y fuera de Docker. Así sobreviven aunque Docker Desktop se resetee, que es lo único que borra el volumen. Se conservan las **14 más recientes** (cámbialo con `KEEP=30 ./scripts/backup.sh`). Cada ejecución, correcta o fallida, queda anotada en `backups/backup.log`.

### Copia automática diaria

Hay una tarea del Programador de tareas de Windows llamada **"Track - copia diaria"** que ejecuta `backup.sh` **todos los días a las 13:00**. Si el ordenador está apagado a esa hora, la copia se hace en cuanto se enciende. Docker Desktop tiene que estar abierto; si no lo está, la ejecución aparece como `ERROR` en `backups/backup.log`.

```powershell
Get-ScheduledTaskInfo -TaskName "Track - copia diaria"                 # última y próxima ejecución
Start-ScheduledTask -TaskName "Track - copia diaria"                   # hacer una copia ahora
Set-ScheduledTask -TaskName "Track - copia diaria" -Trigger (New-ScheduledTaskTrigger -Daily -At 21:00)   # cambiar la hora
Unregister-ScheduledTask -TaskName "Track - copia diaria"              # quitarla
```

Postgres también está expuesto en `127.0.0.1:5433` (usuario `track`, contraseña `track`, base `track`) para conectarte con DBeaver, psql, etc.

## Arquitectura (backend)

```
backend/src/
├── domain/            Entidades (Task, Epic, Project, Page, User) y puertos (interfaces de repositorio)
├── application/       Casos de uso: AuthService, ProjectService, EpicService, TaskService, PageService
├── infrastructure/
│   ├── persistence/
│   │   ├── postgres/  Adaptador PostgreSQL + migraciones
│   │   ├── memory/    Adaptador en memoria (mismos puertos)
│   │   └── index.ts   ← único sitio donde se elige la base de datos
│   ├── security/      bcrypt y JWT
│   ├── seed.ts        Datos iniciales (primer arranque)
│   └── nido-data.ts   Épicas, tareas y páginas reales de Nido
├── interfaces/http/   API REST (Fastify + validación con zod)
├── tools/             Scripts: load-nido.ts, set-password.ts
├── composition.ts     Conecta los adaptadores con los casos de uso (API y scripts)
└── main.ts            Arranque de la API
```

El dominio y los casos de uso no saben qué base de datos hay detrás. Para **cambiar de base de datos**:

1. Crea `infrastructure/persistence/<nueva>/` con clases que implementen `UserRepository`, `ProjectRepository`, `EpicRepository`, `TaskRepository` y `PageRepository` (de `domain/ports.ts`).
2. Añade el caso en `infrastructure/persistence/index.ts`.
3. Arranca con `DB_DRIVER=<nueva>`.

Para probarlo sin Postgres: `DB_DRIVER=memory docker compose up -d --build api web` (los datos se pierden al reiniciar).

## API

| Método | Ruta | |
|---|---|---|
| POST | `/api/auth/login` | `{username, password}` → `{token, user}` |
| POST | `/api/auth/password` | `{currentPassword, newPassword}` (cambia la tuya) |
| GET | `/api/users` | Usuarios (para asignar responsables) |
| GET/POST | `/api/projects/:id/epics` | Épicas del proyecto / crear épica `{name, color?}` |
| PATCH/DELETE | `/api/epics/:id` | Editar / borrar épica (sus tareas quedan sin épica) |
| GET | `/api/projects` | Lista de proyectos |
| POST | `/api/projects` | `{name, key?, color?}` |
| GET/POST | `/api/projects/:id/tasks` | Tareas del proyecto / crear tarea (`epicId?`, `assigneeId?`) |
| PATCH/DELETE | `/api/tasks/:id` | Editar / borrar tarea |
| POST | `/api/tasks/:id/move` | `{status, position}` (arrastrar y soltar) |
| GET/POST | `/api/pages` | Páginas (`?projectId=`) / crear página |
| GET/PATCH/DELETE | `/api/pages/:id` | Ver / editar / borrar página |

Estados de las tareas: `backlog`, `todo`, `in_progress`, `review` y `done`.

## Desarrollo sin Docker (opcional)

```bash
docker compose up -d db
cd backend && npm install && npm run dev      # API en :3000 (usa localhost:5433)
cd frontend && npm install && npm run dev     # web en :5173
```

## Editor de páginas

- `# ` título · `## ` subtítulo · `- ` lista · `[] ` casilla
- Enter crea un bloque nuevo, y Backspace al inicio de un bloque lo une con el anterior
- Al pasar el ratón por un bloque aparece a la izquierda un selector de tipo
- Se guarda solo
