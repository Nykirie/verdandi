package com.nykirie.verdandi;

import com.nykirie.verdandi.testcontainers.SharedPostgresContainer;
import org.testcontainers.postgresql.PostgreSQLContainer;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;

public abstract class AbstractPostgresTest {

    @ServiceConnection
    static final PostgreSQLContainer postgres = SharedPostgresContainer.getInstance();
}
