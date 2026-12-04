package br.ceub.ecofeira.web.controller;

import io.swagger.v3.oas.annotations.Hidden;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

/** Abrir a raiz da API leva direto ao Swagger. */
@Controller
@Hidden
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "redirect:/api/docs";
    }
}
