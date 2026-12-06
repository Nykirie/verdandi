# Verdandi

A Spring Boot web application (`com.nykirie:Verdandi`).

## Requirements

- Java 25
- Maven (or use the bundled wrapper `./mvnw`)

## Getting started

```bash
# Run the app
./mvnw spring-boot:run

# Run the tests
./mvnw test

# Build a runnable jar
./mvnw clean package
java -jar target/Verdandi-0.0.1-SNAPSHOT.jar
```

The app starts on <http://localhost:8080> by default. Configuration lives in
`src/main/resources/application.properties`.

## Tech stack

- Spring Boot 4.2.0
- Spring Web MVC
- Maven

## Project structure

```
src/
├── main/
│   ├── java/com/nykirie/verdandi/   # Application code
│   └── resources/                   # Configuration
└── test/java/com/nykirie/verdandi/  # Tests
```
