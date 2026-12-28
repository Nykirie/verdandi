package com.nykirie.verdandi.controller;

import com.nykirie.verdandi.exception.StudioNotFoundException;
import com.nykirie.verdandi.service.StudioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.ResponseStatus;

@Controller
@RequiredArgsConstructor
public class PublicPageController {

    private final StudioService studioService;

    @GetMapping("/{slug:(?!app$)[a-z0-9-]+}")
    public String findStudioBySlug(Model model, @PathVariable String slug) {
        model.addAttribute("studio", studioService.findStudioBySlug(slug));
        return "studio";
    }


    @ExceptionHandler(StudioNotFoundException.class)
    @ResponseStatus(HttpStatus.NOT_FOUND)
    public String studioNotFound() {
        return "studio-not-found";
    }
}
