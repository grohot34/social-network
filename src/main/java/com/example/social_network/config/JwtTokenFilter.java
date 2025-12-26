package com.example.social_network.config;

import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Collections;
import java.util.logging.Logger;

public class JwtTokenFilter extends OncePerRequestFilter {

    private static final Logger logger = Logger.getLogger(JwtTokenFilter.class.getName());
    private final JwtUtil jwtUtil;

    public JwtTokenFilter(JwtUtil jwtUtil) {
        this.jwtUtil = jwtUtil;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String requestURI = request.getRequestURI();
        String method = request.getMethod();
        logger.info("=== JwtTokenFilter: " + method + " " + requestURI + " ===");
        
        String token = extractToken(request);
        logger.info("Token extracted: " + (token != null ? "YES (length: " + token.length() + ")" : "NO"));

        if (token != null) {
            boolean isValid = jwtUtil.validateToken(token);
            logger.info("Token valid: " + isValid);
            
            if (isValid) {
                String username = jwtUtil.extractUsername(token);
                logger.info("Username from token: " + username);

                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(username, null, Collections.emptyList());
                SecurityContextHolder.getContext().setAuthentication(auth);
                logger.info("Authentication set for user: " + username);
            } else {
                logger.warning("Token is invalid!");
            }
        } else {
            logger.info("No token provided - request will proceed without authentication");
        }

        logger.info("Proceeding with filter chain for: " + requestURI);
        filterChain.doFilter(request, response);
        logger.info("Filter chain completed for: " + requestURI);
    }

    private String extractToken(HttpServletRequest request) {
        String bearerToken = request.getHeader("Authorization");
        if (bearerToken != null && bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7);
        }
        return null;
    }
}