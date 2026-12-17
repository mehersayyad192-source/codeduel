 package com.codeduel.auth;

import com.codeduel.security.SecurityEventService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private static final String NAME_RULE = "^[A-Za-z0-9_]{3,20}$";

    private final AppUserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final SecurityEventService events;
    private final PasswordResetService resets;

    public AuthController(AppUserRepository users, PasswordEncoder encoder, JwtService jwtService,
            SecurityEventService events, PasswordResetService resets) {
        this.users = users;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.events = events;
        this.resets = resets;
    }

    // email is optional at login; it is saved only when registering
    public record Credentials(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name,
            @NotBlank @Size(min = 6, max = 72, message = "Password must be 6 to 72 characters") String password,
            @Email @Size(max = 120) String email
    ) {}

    public record AuthResponse(String name, String token) {}

    public record NameOnly(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name
    ) {}

    public record ResetRequest(
            @NotBlank @Pattern(regexp = NAME_RULE, message = "Name: 3-20 letters, digits or _") String name,
            @NotBlank @Pattern(regexp = "^[0-9]{6}$", message = "Code must be 6 digits") String code,
            @NotBlank @Size(min = 6, max = 72, message = "Password must be 6 to 72 characters") String newPassword
    ) {}

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody Credentials req) {
        if (users.existsByName(req.name())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This name is already taken");
        }
        String email = req.email() == null || req.email().isBlank() ? null : req.email().trim();
        AppUser user = users.save(new AppUser(req.name(), encoder.encode(req.password()), email));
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

    @PostMapping("/logout")
    @Transactional
    public void logout(Authentication auth) {
        AppUser user = users.findByName(auth.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Login required"));
        user.revokeTokens();
        users.save(user);
    }

    // Always the same answer, so it does not reveal whether a name exists
    @PostMapping("/forgot")
    public Map<String, String> forgot(@Valid @RequestBody NameOnly req) {
        resets.requestCode(req.name());
        return Map.of("message", "If this account has an email, a 6-digit code has been sent.");
    }

    @PostMapping("/reset")
    public Map<String, String> reset(@Valid @RequestBody ResetRequest req) {
        boolean ok = resets.resetPassword(req.name(), req.code(), req.newPassword());
        if (!ok) {
            events.log("RESET_FAILED", req.name(), "");
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid or expired code");
        }
        events.log("PASSWORD_RESET", req.name(), "");
        return Map.of("message", "Password changed. Please log in again.");
    }
}