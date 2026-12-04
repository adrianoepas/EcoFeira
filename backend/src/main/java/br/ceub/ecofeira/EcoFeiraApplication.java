package br.ceub.ecofeira;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * Ponto de entrada da API do EcoFeira.
 *
 * Arquitetura em camadas (monolito modular):
 * controller (HTTP) → service (regra de negócio) → repository (JPA) → banco.
 */
@SpringBootApplication
public class EcoFeiraApplication {

    public static void main(String[] args) {
        SpringApplication.run(EcoFeiraApplication.class, args);
    }
}
