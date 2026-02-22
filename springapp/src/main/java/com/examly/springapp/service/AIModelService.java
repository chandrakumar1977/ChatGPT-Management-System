package com.examly.springapp.service;

import com.examly.springapp.model.AIModel;
import com.examly.springapp.repository.AIModelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class AIModelService {

    @Autowired
    private AIModelRepository aiModelRepository;

    public AIModel createAIModel(AIModel aiModel) {
        aiModel.setCreatedDate(LocalDateTime.now());
        return aiModelRepository.save(aiModel);
    }

    public Optional<AIModel> getAIModelById(Long id) {
        return aiModelRepository.findById(id);
    }

    public List<AIModel> getAllAIModels() {
        return aiModelRepository.findAll();
    }

    public List<AIModel> getActiveAIModels() {
        return aiModelRepository.findByIsActiveTrue();
    }

    public Optional<AIModel> getAIModelByName(String modelName) {
        return aiModelRepository.findByModelName(modelName);
    }

    public List<AIModel> getAIModelsByProvider(String provider) {
        return aiModelRepository.findByProvider(provider);
    }

    public AIModel updateAIModel(Long id, AIModel aiModelDetails) {
        AIModel aiModel = aiModelRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("AI Model not found"));
        
        aiModel.setModelName(aiModelDetails.getModelName());
        aiModel.setProvider(aiModelDetails.getProvider());
        aiModel.setVersion(aiModelDetails.getVersion());
        aiModel.setCapabilities(aiModelDetails.getCapabilities());
        aiModel.setCostPerToken(aiModelDetails.getCostPerToken());
        aiModel.setIsActive(aiModelDetails.getIsActive());
        
        return aiModelRepository.save(aiModel);
    }

    public void deleteAIModel(Long id) {
        aiModelRepository.deleteById(id);
    }
}
