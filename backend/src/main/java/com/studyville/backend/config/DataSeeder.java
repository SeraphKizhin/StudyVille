package com.studyville.backend.config;

import com.studyville.backend.model.CosmeticItem;
import com.studyville.backend.model.LogEventCatalog;
import com.studyville.backend.model.Skill;
import com.studyville.backend.repository.CosmeticItemRepository;
import com.studyville.backend.repository.LogEventCatalogRepository;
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

    @Bean
    CommandLineRunner initLogCatalog(LogEventCatalogRepository catalogRepo) {
        return args -> {
            if (catalogRepo.count() == 0) {
                catalogRepo.saveAll(List.of(
                    new LogEventCatalog("Your villager brewed a warm mug of chamomile tea{outfit} and watched the clouds drift over StudyVille.", "General", false),
                    new LogEventCatalog("A stray ginger cat curled up beside your villager's desk and started purring.", "General", false),
                    new LogEventCatalog("Your villager tidied up their study desk{outfit} and hummed along to a lo-fi beat.", "General", false),
                    new LogEventCatalog("A gentle afternoon breeze rattled the cottage shutters while your villager stayed in the zone.", "General", false),
                    new LogEventCatalog("Your villager watered the tiny potted fern on the windowsill.", "General", false),
                    new LogEventCatalog("The village baker waved through the window as your villager took a quick stretch break.", "General", false),

                    new LogEventCatalog("A shooting star streaked across the StudyVille sky! Your villager made a wish for focus.", "General", true),
                    new LogEventCatalog("The Village Elder praised your villager's Lv. {level} {skill} discipline{outfit}.", "General", true),
                    new LogEventCatalog("Your villager found a shiny lucky pebble tucked between old notebooks.", "General", true),
                    new LogEventCatalog("Neighbors gathered outside the cottage to admire your villager's dedication to {skill}.", "General", true),

                    new LogEventCatalog("Your villager hunted down a sneaky semicolon bug without losing their cool.", "Coding", false),
                    new LogEventCatalog("Terminal green text reflected off your villager's eyes{outfit} during a deep coding flow.", "Coding", false),
                    new LogEventCatalog("Your villager refactored a messy function into pure poetry (+Coding insight).", "Coding", true),

                    new LogEventCatalog("Your villager mixed a fresh palette of cozy pastel colors at their easel.", "Art", false),
                    new LogEventCatalog("Charcoal smudges appeared on your villager's cheek while sketching village rooftops.", "Art", false),
                    new LogEventCatalog("A passing traveler stopped to compliment your villager's latest sketch (+Art pride).", "Art", true),

                    new LogEventCatalog("Your villager color-coded a stack of flashcards with satisfying precision.", "Studying", false),
                    new LogEventCatalog("Pages rustled softly as your villager connected two tricky concepts in the library.", "Studying", false),
                    new LogEventCatalog("Eureka! A tough chapter finally clicked into place for your villager (+Studying clarity).", "Studying", true),

                    new LogEventCatalog("Your villager tapped their pen thoughtfully, searching for the perfect opening line.", "Writing", false),
                    new LogEventCatalog("Ink flowed smoothly across the parchment as your villager drafted a new scene.", "Writing", false),
                    new LogEventCatalog("Your villager finished a whole chapter without deleting a single paragraph (+Writing flow).", "Writing", true),

                    new LogEventCatalog("The cozy aroma of garlic and herbs drifted out of your villager's cottage kitchen.", "Cooking", false),
                    new LogEventCatalog("Your villager taste-tested a simmering pot and added a pinch of sea salt.", "Cooking", false),
                    new LogEventCatalog("Your villager nailed a brand-new recipe on the very first try (+Cooking mastery).", "Cooking", true),

                    new LogEventCatalog("Your villager laced up their sneakers and warmed up at the village training yard.", "Gym", false),
                    new LogEventCatalog("Steady breathing and solid form—your villager powered through another tough set.", "Gym", false),
                    new LogEventCatalog("Personal best! Your villager hit a new strength milestone at the sparring grounds (+Gym).", "Gym", true)
                ));
                System.out.println("Seeded StudyVille logbook event catalog!");
            }
        };
    }
}