package br.ceub.ecofeira;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Testes de integração: sobem a API inteira com H2 e os dados de demonstração. */
@SpringBootTest
@AutoConfigureMockMvc
@DirtiesContext(classMode = DirtiesContext.ClassMode.AFTER_EACH_TEST_METHOD)
class EcoFeiraApiTest {

    @Autowired
    private MockMvc mvc;

    @Autowired
    private ObjectMapper json;

    @Test
    void catalogoEhPublicoEFiltraPorCategoria() throws Exception {
        mvc.perform(get("/api/v1/produtos").param("categoria", "ORQUIDEAS"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(2))
                .andExpect(jsonPath("$[0].produtor.nomeFantasia").value("Orquidário Flor do Cerrado"));
    }

    @Test
    void loginComSenhaErradaDevolve401() throws Exception {
        mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"cliente@ecofeira.com\",\"senha\":\"errada\"}"))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Credenciais inválidas"));
    }

    @Test
    void rotaProtegidaSemTokenDevolve401() throws Exception {
        mvc.perform(get("/api/v1/pedidos")).andExpect(status().isUnauthorized());
    }

    @Test
    void cadastroNaoPermiteVirarAdmin() throws Exception {
        mvc.perform(post("/api/v1/auth/register").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Hacker\",\"email\":\"h@x.com\",\"senha\":\"123456\",\"role\":\"ADMIN\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.usuario.role").value("CONSUMIDOR"));
    }

    @Test
    void checkoutBaixaEstoqueECancelamentoDevolve() throws Exception {
        String token = login("cliente@ecofeira.com", "123456");
        JsonNode produto = primeiroProduto("CACTOS");
        int estoqueInicial = produto.get("estoque").asInt();

        String corpo = """
                {"enderecoEntrega":"SQS 308, Brasília - DF",
                 "itens":[{"produtoId":"%s","quantidade":2}]}
                """.formatted(produto.get("id").asText());
        JsonNode pedido = lerJson(mvc.perform(post("/api/v1/pedidos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(produto.get("preco").asDouble() * 2))
                .andExpect(jsonPath("$.status").value("PENDENTE"))
                .andReturn().getResponse().getContentAsString());

        assertThat(primeiroProduto("CACTOS").get("estoque").asInt()).isEqualTo(estoqueInicial - 2);

        mvc.perform(post("/api/v1/pedidos/" + pedido.get("id").asText() + "/cancelar")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELADO"));

        assertThat(primeiroProduto("CACTOS").get("estoque").asInt()).isEqualTo(estoqueInicial);
    }

    @Test
    void checkoutRecusaQuantidadeMaiorQueEstoque() throws Exception {
        String token = login("cliente@ecofeira.com", "123456");
        JsonNode produto = primeiroProduto("CACTOS");
        String corpo = """
                {"enderecoEntrega":"Rua A","itens":[{"produtoId":"%s","quantidade":999}]}
                """.formatted(produto.get("id").asText());
        mvc.perform(post("/api/v1/pedidos").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Estoque insuficiente para " + produto.get("nome").asText()));
    }

    @Test
    void produtorNaoAlteraProdutoDeOutroProdutor() throws Exception {
        String token = login("produtor@ecofeira.com", "123456"); // dono do Sítio Verde Vivo
        JsonNode orquidea = primeiroProduto("ORQUIDEAS");          // é do Orquidário
        String corpo = """
                {"nome":"Hackeado","preco":0.01,"unidade":"vaso","estoque":1,"categoria":"ORQUIDEAS"}
                """;
        mvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders
                        .put("/api/v1/produtos/" + orquidea.get("id").asText())
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(corpo))
                .andExpect(status().isForbidden());
    }

    private String login(String email, String senha) throws Exception {
        String resposta = mvc.perform(post("/api/v1/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"%s\",\"senha\":\"%s\"}".formatted(email, senha)))
                .andExpect(status().isOk())
                .andReturn().getResponse().getContentAsString();
        return lerJson(resposta).get("access_token").asText();
    }

    private JsonNode primeiroProduto(String categoria) throws Exception {
        String resposta = mvc.perform(get("/api/v1/produtos").param("categoria", categoria))
                .andReturn().getResponse().getContentAsString();
        return lerJson(resposta).get(0);
    }

    private JsonNode lerJson(String texto) throws Exception {
        return json.readTree(texto);
    }
}
