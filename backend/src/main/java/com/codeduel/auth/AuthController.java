 package com.codeduel.auth;

import com.codeduel.security.SecurityEventService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String NAME_RULE = "^[A-Za-z0-9_]{3,20}$";

    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final SecurityEventService events;

    public AuthController(AppUserRepository users, PasswordEncoder encoder,
            JwtService jwtService, SecurityEventService events) {
        this.users = users;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.events = events;
    }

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
        AppUser user = users.save(new AppUser(req.name(), encoder.encode(req.password())));
        return new AuthResponse(user.getName(), jwtService.createToken(user.getName(), user.getTokenVersion()));
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody Credentials req) {
        AppUser user = users.findByName(req.name()).orElse(null);
        if (user == null || !encoder.matches(req.password(), user.getPasswordHash())) {
            events.log("LOGIN_FAILED", req.name(), "");
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Wrong name or password");
        }
        events.log("LOGIN_OK", req.name(), "");
        return new AuthResponse(user.getName(), jwtService.createToken(user.getName(), user.getTokenVersion()));
    }

    // Revokes every token issued for this user so far (including this one)
    @PostMapping("/logout")
    @Transactional
    public void logout(Authentication auth) {
        AppUser user = users.findByName(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required"));
        user.revokeTokens();
        users.save(user);
    }
}