 package com.codeduel.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;

    public AuthController(AppUserRepository users, PasswordEncoder encoder, JwtService jwtService) {
        this.users = users;
        this.encoder = encoder;
        this.jwtService = jwtService;
    }

    // Name: letters, digits and underscore only (3 to 20 chars)
    private static final String NAME_RULE = "^[A-Za-z0-9_]{3,20}$";

    public record Credentials(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name,
            @NotBlank @Size(min = 6, max = 72, message = "Password must be 6 to 72 characters") String password
    ) {}

    public record AuthResponse(String name, String token) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody Credentials req) {
        if (users.existsByName(req.name())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This name is already taken");
        }
        users.save(new AppUser(req.name(), encoder.encode(req.password())));
        return new AuthResponse(req.name(), jwtService.createToken(req.name()));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody Credentials req) {
        AppUser user = users.findByName(req.name())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong name or password"));
        if (!encoder.matches(req.password(), user.getPasswordHash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong name or password");
        }
        return new AuthResponse(user.getName(), jwtService.createToken(user.getName()));
    }
}