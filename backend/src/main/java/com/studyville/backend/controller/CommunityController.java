package com.studyville.backend.controller;

import com.studyville.backend.dto.CommentResponse;
import com.studyville.backend.dto.PostResponse;
import com.studyville.backend.service.CommunityService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/community")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityService communityService;

    @PostMapping("/posts")
    public ResponseEntity<?> createPost(
            @RequestParam("userId") Long userId,
            @RequestParam("sessionId") Long sessionId,
            @RequestParam(value = "contentText", required = false) String contentText,
            @RequestParam(value = "image", required = false) MultipartFile imageFile
    ) {
        try {
            return ResponseEntity.ok(communityService.createPost(userId, sessionId, contentText, imageFile));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/posts")
    public ResponseEntity<List<PostResponse>> getFeed(@RequestParam(required = false) Long userId) {
        return ResponseEntity.ok(communityService.getCommunityFeed(userId));
    }

    @PostMapping("/posts/{postId}/like")
    public ResponseEntity<?> toggleLike(@PathVariable Long postId, @RequestParam Long userId) {
        try {
            return ResponseEntity.ok(communityService.toggleLike(postId, userId));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/posts/{postId}/comments")
    public ResponseEntity<?> addComment(@PathVariable Long postId, @RequestBody Map<String, Object> body) {
        try {
            Long userId = Long.valueOf(body.get("userId").toString());
            String commentText = (String) body.get("commentText");
            CommentResponse response = communityService.addComment(postId, userId, commentText);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}