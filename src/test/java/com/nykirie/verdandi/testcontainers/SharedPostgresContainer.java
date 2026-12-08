package com.nykirie.verdandi.testcontainers;

import org.testcontainers.postgresql.PostgreSQLContainer;
import org.testcontainers.utility.DockerImageName;

import java.util.Map;


public final class SharedPostgresContainer {

    private static final PostgreSQLContainer CONTAINER =
            new PostgreSQLContainer(DockerImageName.parse("postgres:18"))
                    .withDatabaseName("verdandi")
                    .withTmpFs(Map.of("/var/lib/postgresql", "rw"));

    static {
        CONTAINER.start();
    }

    private SharedPostgresContainer() {
    }

    public static PostgreSQLContainer getInstance() {
        return CONTAINER;
    }
}