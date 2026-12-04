package com.studyville.backend.service;

import com.studyville.backend.dto.InventoryItemResponse;
import com.studyville.backend.dto.WorldLogResponse;
import com.studyville.backend.model.*;
import com.studyville.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Random;

@Service
@RequiredArgsConstructor
public class VirtualWorldService {

    private final CosmeticItemRepository cosmeticItemRepository;
    private final UserInventoryRepository userInventoryRepository;
    private final VirtualWorldLogRepository virtualWorldLogRepository;
    private final UserRepository userRepository;
    private final UserSkillStatRepository userSkillStatRepository;
    private final Random random = new Random();
    private final LogEventCatalogRepository logEventCatalogRepository;

    @Transactional
    public InventoryItemResponse rollAndGrantCosmetic(User user, FocusSession session) {
        List<CosmeticItem> allItems = cosmeticItemRepository.findAll();
        List<CosmeticItem> unowned = allItems.stream()
                .filter(item -> !userInventoryRepository.existsByUser_UserIdAndItem_ItemId(user.getUserId(), item.getItemId()))
                .toList();

        if (unowned.isEmpty()) {
            return null;
        }

        CosmeticItem rolled = unowned.get(random.nextInt(unowned.size()));
        UserInventory inv = new UserInventory();
        inv.setUser(user);
        inv.setItem(rolled);
        inv.setSourceSession(session);
        inv.setEquipped(false);
        UserInventory saved = userInventoryRepository.save(inv);

        return toInventoryDto(saved);
    }

    public List<InventoryItemResponse> getUserInventory(Long userId) {
        return userInventoryRepository.findByUser_UserIdOrderByAcquiredAtDesc(userId).stream()
                .map(this::toInventoryDto)
                .toList();
    }

    @Transactional
    public List<InventoryItemResponse> toggleEquipItem(Long userId, Long inventoryId) {
        UserInventory target = userInventoryRepository.findById(inventoryId)
                .orElseThrow(() -> new IllegalArgumentException("Inventory item not found."));

        if (!target.getUser().getUserId().equals(userId)) {
            throw new IllegalArgumentException("You do not own this cosmetic item.");
        }

        boolean newState = !target.isEquipped();
        if (newState) {
            String category = target.getItem().getItemCategory();
            List<UserInventory> equipped = userInventoryRepository.findByUser_UserIdAndIsEquippedTrue(userId);
            for (UserInventory eq : equipped) {
                if (eq.getItem().getItemCategory().equals(category)) {
                    eq.setEquipped(false);
                    userInventoryRepository.save(eq);
                }
            }
        }

        target.setEquipped(newState);
        userInventoryRepository.save(target);

        String actionText = newState
                ? "Your villager put on the " + target.getItem().getItemName() + " " + target.getItem().getImageAssetPath() + " and admired their reflection."
                : "Your villager neatly stored the " + target.getItem().getItemName() + " back in the wardrobe.";
        saveLog(target.getUser(), actionText, true);

        return getUserInventory(userId);
    }

    @Transactional
    public void logSessionActivity(User user, String skillName, int durationMinutes) {
        String text = switch (skillName) {
            case "Coding" -> "Your villager brewed fresh coffee and debugged a stubborn script for " + durationMinutes + "m (+Coding).";
            case "Art" -> "Your villager sketched a cozy village landscape at their drafting desk for " + durationMinutes + "m (+Art).";
            case "Studying" -> "Your villager highlighted a stack of ancient library tomes for " + durationMinutes + "m (+Studying).";
            case "Writing" -> "Your villager filled three parchment pages by candlelight for " + durationMinutes + "m (+Writing).";
            case "Cooking" -> "Your villager simmered a fragrant stew in the cottage kitchen for " + durationMinutes + "m (+Cooking).";
            case "Gym" -> "Your villager trained at the village sparring grounds for " + durationMinutes + "m (+Gym).";
            default -> "Your villager stayed deeply focused on " + skillName + " for " + durationMinutes + "m.";
        };
        saveLog(user, text, true);
    }

    @Transactional
        public WorldLogResponse pullRandomCatalogLog(Long userId, String activeSkillName) {
            User user = userRepository.findById(userId)
                    .orElseThrow(() -> new IllegalArgumentException("User not found."));

            UserSkillStat topStat = userSkillStatRepository.findByUser_UserId(userId).stream()
                    .max(Comparator.comparingInt(UserSkillStat::getCurrentLevel)
                            .thenComparingInt(UserSkillStat::getCurrentExp))
                    .orElse(null);

            String skillName = (activeSkillName != null && !activeSkillName.isBlank())
                    ? activeSkillName
                    : (topStat != null ? topStat.getSkill().getSkillName() : "General");
            int level = topStat != null ? topStat.getCurrentLevel() : 1;

            List<LogEventCatalog> pool = logEventCatalogRepository.findBySkillCategoryIn(
                    List.of("General", skillName)
            );

            if (pool.isEmpty()) {
                pool = logEventCatalogRepository.findAll();
            }

            LogEventCatalog picked = pool.get(random.nextInt(pool.size()));

            List<UserInventory> equipped = userInventoryRepository.findByUser_UserIdAndIsEquippedTrue(userId);
            String outfitText = equipped.isEmpty()
                    ? ""
                    : " while wearing their " + equipped.get(random.nextInt(equipped.size())).getItem().getItemName();

            String rendered = picked.getTemplateText()
                    .replace("{username}", user.getUsername())
                    .replace("{skill}", skillName)
                    .replace("{level}", String.valueOf(level))
                    .replace("{outfit}", outfitText);

            VirtualWorldLog saved = saveLog(user, rendered, picked.isNotable());
            return new WorldLogResponse(saved.getLogId(), saved.getLogText(), saved.isNotable(), saved.getGeneratedAt());
        }

        public List<WorldLogResponse> getRecentLogs(Long userId) {
            List<VirtualWorldLog> logs = virtualWorldLogRepository.findTop20ByUser_UserIdOrderByGeneratedAtDesc(userId);
            if (logs.isEmpty()) {
                return List.of(pullRandomCatalogLog(userId, null));
            }
            return logs.stream()
                    .map(l -> new WorldLogResponse(l.getLogId(), l.getLogText(), l.isNotable(), l.getGeneratedAt()))
                    .toList();
        }

    private VirtualWorldLog saveLog(User user, String text, boolean notable) {
        VirtualWorldLog log = new VirtualWorldLog();
        log.setUser(user);
        log.setLogText(text);
        log.setNotable(notable);
        return virtualWorldLogRepository.save(log);
    }

    private InventoryItemResponse toInventoryDto(UserInventory inv) {
        return new InventoryItemResponse(
                inv.getInventoryId(),
                inv.getItem().getItemId(),
                inv.getItem().getItemName(),
                inv.getItem().getItemCategory(),
                inv.getItem().getRarity(),
                inv.getItem().getImageAssetPath(),
                inv.isEquipped(),
                inv.getAcquiredAt()
        );
    }
}