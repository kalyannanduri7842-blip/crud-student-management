package com.staffora.security;

import com.staffora.domain.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey key;
    private final long accessExpirationMs;
    private final long refreshExpirationMs;

    public JwtService(
        @Value("${staffora.jwt.secret}") String secret,
        @Value("${staffora.jwt.access-expiration-ms}") long accessExpirationMs,
        @Value("${staffora.jwt.refresh-expiration-ms}") long refreshExpirationMs
    ) {
        String padded = secret.length() >= 32 ? secret : (secret + "0".repeat(32 - secret.length()));
        this.key = Keys.hmacShaKeyFor(padded.getBytes(StandardCharsets.UTF_8));
        this.accessExpirationMs = accessExpirationMs;
        this.refreshExpirationMs = refreshExpirationMs;
    }

    public String generateAccessToken(User user) {
        return buildToken(user, accessExpirationMs, "ACCESS");
    }

    public String generateRefreshToken(User user) {
        return buildToken(user, refreshExpirationMs, "REFRESH");
    }

    public long getAccessExpirationSeconds() {
        return accessExpirationMs / 1000L;
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
            .verifyWith(key)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }

    private String buildToken(User user, long ttlMs, String tokenType) {
        Date now = new Date();
        return Jwts.builder()
            .subject(user.getEmail())
            .claim("userId", user.getId())
            .claim("role", user.getRole().name())
            .claim("type", tokenType)
            .issuedAt(now)
            .expiration(new Date(now.getTime() + ttlMs))
            .signWith(key)
            .compact();
    }
}
