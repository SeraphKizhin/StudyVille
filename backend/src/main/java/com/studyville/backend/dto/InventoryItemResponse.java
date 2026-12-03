package com.studyville.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@AllArgsConstructor
public class InventoryItemResponse {
    private Long inventoryId;
    private Long itemId;
    private String itemName;
    private String itemCategory;
    private String rarity;
    private String imageAssetPath;
    private boolean equipped;
    private LocalDateTime acquiredAt;
}