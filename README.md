# Verdandi

**A Spring Boot web application by [Nykirie](https://github.com/Nykirie)**

*Public repository, proprietary code: all rights reserved.*

[![Build](https://github.com/Nykirie/verdandi/actions/workflows/build-and-test.yml/badge.svg)](https://github.com/Nykirie/verdandi/actions/workflows/build-and-test.yml)
![Java](https://img.shields.io/badge/Java-25-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-4.2.0-6DB33F)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-18-336791)


---

## Table of contents

- [Overview](#overview)
- [Tech stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Database and migrations](#database-and-migrations)
- [Testing](#testing)
- [Building and running the jar](#building-and-running-the-jar)
- [Continuous integration](#continuous-integration)
- [Development workflow](#development-workflow)
- [Troubleshooting](#troubleshooting)
- [Project structure](#project-structure)
- [Access and license](#access-and-license)

## Overview

Verdandi is an appointment-booking app for solo specialists who work by
appointment: nail technicians, hairdressers, cosmetologists, massage therapists
and fitness trainers. The backend is Spring Boot with PostgreSQL, the dashboard
is a React app, and both ship as one jar.

### What works today

- Registration and sign-in with a session cookie and CSRF protection.
- Onboarding: choose a profession, name the studio page, then keep, edit or add
  to the suggested services. They start in a category named after the profession.
- Services and categories: add, edit, delete, hide and reorder.
- API documentation with Swagger UI (`dev` profile only).

Online booking and the public studio page are not built yet.

> In Norse myth, Verðandi is the Norn of the present. She keeps watch at the
> well beneath Yggdrasil, guarded by Mímir, which is why the database service
> account is called `mimir`.

## Tech stack

| Area            | Technology                                          |
|-----------------|-----------------------------------------------------|
| Language        | Java 25                                             |
| Framework       | Spring Boot 4.2.0 (Spring Web MVC, Spring Security) |
| Frontend        | React, TypeScript, Vite, Tailwind CSS, daisyUI      |
| Persistence     | Spring Data JPA (Hibernate), PostgreSQL 18          |
| Migrations      | Flyway                                              |
| Observability   | Spring Boot Actuator                                |
| Developer tools | Spring Boot DevTools, Docker Compose                |
| Testing         | JUnit 6, Mockito, Testcontainers                    |
| Build           | Maven 3.10 (via the Maven Wrapper)                  |
| CI              | GitHub Actions                                      |

## Prerequisites

| Tool   | Version | Notes                                                    |
|--------|---------|----------------------------------------------------------|
| JDK    | 25      | Temurin is used in CI                                    |
| Docker | Recent  | Needed for the local database and for running the tests |
| Maven  | —       | Optional; use the bundled `./mvnw`                       |

## Quick start

```bash
# 1. Clone the repository
git clone https://github.com/Nykirie/verdandi.git
cd verdandi

# 2. Create your local environment file and fill in the values
cp .env.example .env

# 3. Start PostgreSQL
docker compose up -d

# 4. Run the application
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```

The application is now available at <http://localhost:8080>.
Check its health at <http://localhost:8080/actuator/health>.
With the `dev` profile, the API documentation is at
<http://localhost:8080/swagger-ui.html>.

### Frontend development

For instant reload, keep the application running and start Vite next to it (it
needs a local Node.js installation):

```bash
cd frontend
npm ci
npm run dev
```

Open <http://localhost:5173/app/>. Calls to `/api` are forwarded to port 8080.

## Configuration

Configuration lives in `src/main/resources/application.yml`. Secrets and
machine-specific values come from environment variables, which are loaded from
a local `.env` file through `spring.config.import`. Docker Compose reads the
same file.

| Variable      | Used by             | Description                   | Local value                                 |
|---------------|---------------------|-------------------------------|---------------------------------------------|
| `DB_URL`      | Application         | JDBC connection URL           | `jdbc:postgresql://localhost:5432/verdandi` |
| `DB_USER`     | Application, Docker | Database service account      | `mimir`                                     |
| `DB_PASSWORD` | Application, Docker | Service account password      | Generated, see below                        |
| `POSTGRES_DB` | Docker              | Database created on first run | `verdandi`                                  |

Generate the password instead of inventing one, and store it in a password
manager:

```bash
openssl rand -hex 24
```

> [!IMPORTANT]
> `.env` is git-ignored and must never be committed. Outside local development,
> provide these values as environment variables or repository secrets, and use
> a different password for every environment.

## Database and migrations

### Local database

`compose.yml` runs PostgreSQL 18. It listens on `127.0.0.1:5432` only, so it
is not reachable from other machines, and its data is kept in the
`postgres-data` volume.

```bash
docker compose up -d      # start
docker compose stop       # stop, keeping the data
docker compose down -v    # remove the container and delete all local data
```

PostgreSQL creates the database and the `mimir` account only when the volume
is first created. After changing any database value in `.env`, recreate the
volume with `docker compose down -v` followed by `docker compose up -d`.

### Migrations

The schema is owned by Flyway. Migrations live in
`src/main/resources/db/migration` and run automatically on startup.

- Name files `V<version>__<description>.sql`, for example
  `V1__create_users_table.sql`.
- Never edit a migration that has already been applied; add a new one instead.
- Hibernate runs with `ddl-auto: validate`: it checks the entities against the
  schema but never changes it.
- `flyway clean` is disabled to protect the data.

## Testing

```bash
./mvnw test       # unit tests (*Test)
./mvnw verify     # unit and integration tests (*IT), full build
```

Integration tests extend `AbstractPostgresTest`. It connects them through
`@ServiceConnection` to a single PostgreSQL 18 container
(`SharedPostgresContainer`) that starts once per test run and stores its data
in memory. Docker must be running, but no local database or `.env` file is
required.

The frontend has its own checks, run from `frontend/`:

```bash
npm test
npm run lint
npm run format:check
```

Surefire loads Mockito as a Java agent at JVM startup (see `pom.xml`), so the
tests run without self-attach warnings on recent JDKs.

## Building and running the jar

```bash
./mvnw clean package
java -jar target/Verdandi-0.0.1-SNAPSHOT.jar
```

When running the jar outside the project folder, provide `DB_URL`, `DB_USER`
and `DB_PASSWORD` as environment variables.

## Continuous integration

The [Build workflow](.github/workflows/build-and-test.yml) runs on every pull request into
`main` and every push to `main`:

1. Check out the code and set up JDK 25 (Temurin).
2. Compile the backend and build the frontend.
3. Check the frontend formatting, lint it and run its tests.
4. Run the unit tests, then the integration tests with the coverage report.
5. Run the SonarQube Cloud analysis (skipped when no token is set).

A pull request should only be merged once the build is green.

## Development workflow

1. Branch off `main` using a short, descriptive name, for example
   `feat/user-registration` or `fix/login-redirect`.
2. Commit using [Conventional Commits](https://www.conventionalcommits.org/):

   | Type       | Use for                                   | Example                                  |
   |------------|-------------------------------------------|------------------------------------------|
   | `feat`     | A new feature                             | `feat: add user registration endpoint`   |
   | `fix`      | A bug fix                                 | `fix: handle missing email on signup`    |
   | `docs`     | Documentation only                        | `docs: describe local database setup`    |
   | `test`     | Adding or changing tests                  | `test: cover user repository queries`    |
   | `refactor` | Code changes without behaviour changes    | `refactor: extract user mapper`          |
   | `build`    | Build system or dependencies              | `build: add flyway postgresql module`    |
   | `ci`       | CI configuration                          | `ci: cache maven dependencies`           |
   | `chore`    | Maintenance                               | `chore: update gitignore`                |

3. Run `./mvnw verify` locally before pushing.
4. Open a pull request into `main` and wait for the build to pass.

## Troubleshooting

| Problem                                                  | Solution                                                                                    |
|----------------------------------------------------------|---------------------------------------------------------------------------------------------|
| `password authentication failed for user "mimir"`        | The volume was created with old credentials. Run `docker compose down -v`, then `up -d`.    |
| `Connection refused` on port 5432                        | The database isn't running. Start it with `docker compose up -d`.                           |
| Port 5432 is already in use                              | Another PostgreSQL is running locally. Stop it, or change the host port in `compose.yml` and `DB_URL`. |
| Tests fail with `Could not find a valid Docker environment` | Start Docker Desktop, then rerun the tests.                                               |
| `Schema-validation: missing table`                       | An entity has no matching migration. Add a Flyway migration for it.                         |

## Project structure

```
verdandi/
├── .github/workflows/build-and-test.yml  # CI pipeline
├── .env.example                          # Environment variable template
├── compose.yml                           # Local PostgreSQL
├── pom.xml                               # Maven build
├── frontend/                             # React app, built into the jar
└── src/
    ├── main/
    │   ├── java/com/nykirie/verdandi/    # Application code
    │   └── resources/
    │       ├── application.yml           # Application configuration
    │       ├── db/migration/             # Flyway migrations
    │       ├── static/                   # Static assets
    │       └── templates/                # View templates
    └── test/java/com/nykirie/verdandi/
        ├── AbstractPostgresTest.java     # Base class for database tests
        └── testcontainers/               # Shared PostgreSQL container
```

## Access and license

Copyright © 2026 Nykirie. All rights reserved.

The source is public so that it can be read; it is not open source. No part of
this code may be copied, modified, distributed or used without Nykirie's written
permission. Seeing the code does not grant any of these rights.
