package com.studyville.backend.service;

import com.studyville.backend.dto.AuthRequest;
import com.studyville.backend.dto.AuthResponse;
import com.studyville.backend.model.Skill;
import com.studyville.backend.model.User;
import com.studyville.backend.model.UserSkillStat;
import com.studyville.backend.repository.SkillRepository;
import com.studyville.backend.repository.UserRepository;
import com.studyville.backend.repository.UserSkillStatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final SkillRepository skillRepository;
    private final UserSkillStatRepository userSkillStatRepository;
    private final PasswordEncoder passwordEncoder;

    @Transactional
    public AuthResponse register(AuthRequest request) {
        String username = request.getUsername().trim();

        if (username.isEmpty() || request.getPassword().isEmpty()) {
            throw new IllegalArgumentException("Username and password are required.");
        }
        if (userRepository.existsByUsername(username)) {
            throw new IllegalArgumentException("Username is already taken.");
        }

        User user = new User();
        user.setUsername(username);
        user.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        User savedUser = userRepository.save(user);

        List<Skill> allSkills = skillRepository.findAll();
        for (Skill skill : allSkills) {
            UserSkillStat stat = new UserSkillStat();
            stat.setUser(savedUser);
            stat.setSkill(skill);
            stat.setCurrentLevel(1);
            stat.setCurrentExp(0);
            userSkillStatRepository.save(stat);
        }

        return new AuthResponse(savedUser.getUserId(), savedUser.getUsername(), "Registration successful!");
    }

    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByUsername(request.getUsername().trim())
                .orElseThrow(() -> new IllegalArgumentException("Invalid username or password."));

        if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid username or password.");
        }

        return new AuthResponse(user.getUserId(), user.getUsername(), "Login successful!");
    }
}