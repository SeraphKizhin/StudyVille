package com.studyville.backend.config;

import com.studyville.backend.model.Skill;
import com.studyville.backend.repository.SkillRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner initSkills(SkillRepository skillRepository) {
        return args -> {
            if (skillRepository.count() == 0) {
                skillRepository.saveAll(List.of(
                        new Skill("Coding", "Software development, debugging, and programming."),
                        new Skill("Art", "Digital illustration, sketching, and creative design."),
                        new Skill("Studying", "Academic coursework, reading, and exam prep."),
                        new Skill("Writing", "Essays, journaling, documentation, and storytelling."),
                        new Skill("Cooking", "Meal prep, baking, and culinary practice."),
                        new Skill("Gym", "Strength training, cardio, and physical fitness.")
                ));
                System.out.println("Seeded default StudyVille skills!");
            }
        };
    }
}