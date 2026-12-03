package com.studyville.backend.config;

import com.studyville.backend.model.CosmeticItem;
import com.studyville.backend.model.Skill;
import com.studyville.backend.repository.CosmeticItemRepository;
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

    @Bean
    CommandLineRunner initCosmetics(CosmeticItemRepository cosmeticItemRepository) {
        return args -> {
            if (cosmeticItemRepository.count() == 0) {
                cosmeticItemRepository.saveAll(List.of(
                        new CosmeticItem("Cozy Beanie", "Hat", "Common", "🧶"),
                        new CosmeticItem("Wizard Hat", "Hat", "Rare", "🧙"),
                        new CosmeticItem("Golden Crown", "Hat", "Legendary", "👑"),
                        new CosmeticItem("Comfy Hoodie", "Outfit", "Common", "🧥"),
                        new CosmeticItem("Scholar Robe", "Outfit", "Rare", "👘"),
                        new CosmeticItem("Cyber Jacket", "Outfit", "Epic", "🦺"),
                        new CosmeticItem("Steaming Coffee Mug", "Accessory", "Common", "☕"),
                        new CosmeticItem("Lo-Fi Headphones", "Accessory", "Rare", "🎧"),
                        new CosmeticItem("Cyberpunk Glasses", "Accessory", "Epic", "🕶️")
                ));
                System.out.println("Seeded default StudyVille cosmetic items!");
            }
        };
    }
}