package com.studyville.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "cosmetic_items")
@Data
@NoArgsConstructor
public class CosmeticItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long itemId;

    @Column(nullable = false, unique = true, length = 80)
    private String itemName;

    @Column(nullable = false, length = 30)
    private String itemCategory;

    @Column(nullable = false, length = 20)
    private String rarity;

    @Column(nullable = false)
    private String imageAssetPath;

    public CosmeticItem(String itemName, String itemCategory, String rarity, String imageAssetPath) {
        this.itemName = itemName;
        this.itemCategory = itemCategory;
        this.rarity = rarity;
        this.imageAssetPath = imageAssetPath;
    }
}