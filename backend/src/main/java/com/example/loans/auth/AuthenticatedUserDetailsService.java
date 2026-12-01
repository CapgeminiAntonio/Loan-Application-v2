package com.example.loans.auth;

import com.example.loans.application.model.Role;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AuthenticatedUserDetailsService implements UserDetailsService {
    private final NamedParameterJdbcTemplate jdbc;

    public AuthenticatedUserDetailsService(NamedParameterJdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        try {
            return jdbc.queryForObject(
                    "SELECT id, username, full_name, password_hash, role FROM users WHERE username = :username",
                    Map.of("username", username),
                    (rs, rowNum) -> new CurrentUser(
                            rs.getLong("id"), rs.getString("username"), rs.getString("full_name"),
                            Role.valueOf(rs.getString("role")), rs.getString("password_hash")));
        } catch (org.springframework.dao.EmptyResultDataAccessException ex) {
            throw new UsernameNotFoundException("User not found");
        }
    }
}
