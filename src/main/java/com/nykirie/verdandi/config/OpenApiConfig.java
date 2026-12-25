package com.nykirie.verdandi.config;

import io.swagger.v3.oas.annotations.OpenAPIDefinition;
import io.swagger.v3.oas.annotations.info.Info;
import org.springframework.context.annotation.Configuration;

/** The heading of the API description. */
@Configuration
@OpenAPIDefinition(info = @Info(title = "Verdandi API", version = "v1",
    description = "Booking for solo specialists. Sign in first. Studio data is always your own."))
public class OpenApiConfig {
}
