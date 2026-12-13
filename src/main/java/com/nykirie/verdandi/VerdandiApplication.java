package com.nykirie.verdandi;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;

@SpringBootApplication
@EnableJpaRepositories
public class VerdandiApplication {

    public static void main(String[] args) {
        SpringApplication.run(VerdandiApplication.class, args);
    }

}
