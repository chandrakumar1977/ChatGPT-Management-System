package com.examly.springapp.controller;

import com.examly.springapp.model.AIModel;
import com.examly.springapp.service.AIModelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai-models")
@CrossOrigin(origins = "http://localhost:3000")
public class AIModelController {

    @Autowired
    private AIModelService aiModelService;

    @PostMapping
    public ResponseEntity<AIModel> createAIModel(@RequestBody AIModel aiModel) {
        return ResponseEntity.ok(aiModelService.createAIModel(aiModel));
    }

    @GetMapping("/{id}")
    public ResponseEntity<AIModel> getAIModelById(@PathVariable Long id) {
        return aiModelService.getAIModelById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping
    public ResponseEntity<List<AIModel>> getAllAIModels() {
        return ResponseEntity.ok(aiModelService.getAllAIModels());
    }

    @GetMapping("/active")
    public ResponseEntity<List<AIModel>> getActiveAIModels() {
        return ResponseEntity.ok(aiModelService.getActiveAIModels());
    }

    @GetMapping("/by-name/{modelName}")
    public ResponseEntity<AIModel> getAIModelByName(@PathVariable String modelName) {
        return aiModelService.getAIModelByName(modelName)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/by-provider/{provider}")
    public ResponseEntity<List<AIModel>> getAIModelsByProvider(@PathVariable String provider) {
        return ResponseEntity.ok(aiModelService.getAIModelsByProvider(provider));
    }

    @PutMapping("/{id}")
    public ResponseEntity<AIModel> updateAIModel(@PathVariable Long id, @RequestBody AIModel aiModel) {
        return ResponseEntity.ok(aiModelService.updateAIModel(id, aiModel));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteAIModel(@PathVariable Long id) {
        aiModelService.deleteAIModel(id);
        return ResponseEntity.ok().build();
    }
}
