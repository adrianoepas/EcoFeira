package br.ceub.ecofeira.service;

import br.ceub.ecofeira.domain.entity.Usuario;
import br.ceub.ecofeira.domain.enums.Role;
import br.ceub.ecofeira.exception.ConflitoException;
import br.ceub.ecofeira.exception.CredenciaisInvalidasException;
import br.ceub.ecofeira.repository.UsuarioRepository;
import br.ceub.ecofeira.security.JwtService;
import br.ceub.ecofeira.web.dto.AuthResponse;
import br.ceub.ecofeira.web.dto.LoginRequest;
import br.ceub.ecofeira.web.dto.RegisterRequest;
import br.ceub.ecofeira.web.dto.UsuarioResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(request.email().trim())
                .filter(Usuario::isAtivo)
                .filter(u -> passwordEncoder.matches(request.senha(), u.getSenha()))
                // Mesma mensagem para e-mail ou senha errados: não revela quais e-mails existem.
                .orElseThrow(CredenciaisInvalidasException::new);
        return autenticar(usuario);
    }

    @Transactional
    public AuthResponse registrar(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflitoException("E-mail já cadastrado");
        }
        // Segurança: ninguém se cadastra como ADMIN pela API pública.
        Role role = request.role() == Role.PRODUTOR ? Role.PRODUTOR : Role.CONSUMIDOR;
        Usuario usuario = new Usuario(request.nome().trim(), email, passwordEncoder.encode(request.senha()), role);
        return autenticar(usuarioRepository.save(usuario));
    }

    private AuthResponse autenticar(Usuario usuario) {
        return new AuthResponse(jwtService.gerarToken(usuario), UsuarioResponse.de(usuario));
    }
}
