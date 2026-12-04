package com.studyville.backend.controller;

import com.studyville.backend.dto.InventoryItemResponse;
import com.studyville.backend.dto.WorldLogResponse;
import com.studyville.backend.service.VirtualWorldService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/world")
@RequiredArgsConstructor
public class VirtualWorldController {

    private final VirtualWorldService virtualWorldService;

    @GetMapping("/inventory/{userId}")
    public ResponseEntity<List<InventoryItemResponse>> getInventory(@PathVariable Long userId) {
        return ResponseEntity.ok(virtualWorldService.getUserInventory(userId));
    }

    @PostMapping("/inventory/{inventoryId}/equip")
    public ResponseEntity<?> toggleEquip(@PathVariable Long inventoryId, @RequestParam Long userId) {
        try {
            return ResponseEntity.ok(virtualWorldService.toggleEquipItem(userId, inventoryId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/logs/{userId}")
    public ResponseEntity<List<WorldLogResponse>> getLogs(@PathVariable Long userId) {
        return ResponseEntity.ok(virtualWorldService.getRecentLogs(userId));
    }

    @PostMapping("/logs/{userId}/generate")
        public ResponseEntity<WorldLogResponse> generateLog(
                @PathVariable Long userId,
                @RequestParam(required = false) String skillName) {
            return ResponseEntity.ok(virtualWorldService.pullRandomCatalogLog(userId, skillName));
        }
}