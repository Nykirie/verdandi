package com.nykirie.verdandi.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.util.StringUtils;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.ViewControllerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

/**
 * Serves the React app from the JAR. A path that is not a real file and has no extension
 * is a React Router route, so it gets index.html; a missing file like /app/missing.js stays a 404.
 * Not needed once NGINX serves React ({@code try_files $uri /app/index.html}).
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    private static final String APP_LOCATION = "classpath:/static/app/";
    private static final Resource INDEX_HTML = new ClassPathResource("static/app/index.html");

    /** The resource handler ignores an empty path, so the app root needs its own forward. */
    @Override
    public void addViewControllers(ViewControllerRegistry registry) {
        registry.addViewController("/app").setViewName("forward:/app/index.html");
        registry.addViewController("/app/").setViewName("forward:/app/index.html");
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry.addResourceHandler("/app/**")
            .addResourceLocations(APP_LOCATION)
            .resourceChain(true)
            .addResolver(new PathResourceResolver() {
                @Override
                protected Resource getResource(String resourcePath, Resource location) throws IOException {
                    Resource requested = location.createRelative(resourcePath);
                    if (requested.exists() && requested.isReadable()) {
                        return requested;
                    }
                    return StringUtils.getFilenameExtension(resourcePath) == null ? INDEX_HTML : null;
                }
            });
    }
}
