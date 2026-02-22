package com.examly.springapp.service;

import com.examly.springapp.model.Prompt;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.PromptRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Transactional
public class PromptService {

    @Autowired
    private PromptRepository promptRepository;

    public Prompt createPrompt(Prompt prompt) {
        prompt.setCreatedDate(LocalDateTime.now());
        prompt.setUpdatedDate(LocalDateTime.now());
        return promptRepository.save(prompt);
    }

    public Optional<Prompt> getPromptById(Long id) {
        return promptRepository.findById(id);
    }

    public Page<Prompt> getAllPrompts(Pageable pageable) {
        return promptRepository.findAll(pageable);
    }

    public Page<Prompt> getPromptsByUser(User user, Pageable pageable) {
        return promptRepository.findByUser(user, pageable);
    }

    public Page<Prompt> getPublicPrompts(Pageable pageable) {
        return promptRepository.findByIsPublicTrue(pageable);
    }

    public Page<Prompt> getPromptsByCategory(String category, Pageable pageable) {
        return promptRepository.findByCategory(category, pageable);
    }

    public Page<Prompt> searchPrompts(String title, Pageable pageable) {
        return promptRepository.findByTitleContainingIgnoreCase(title, pageable);
    }

    public List<Prompt> getTopPrompts() {
        return promptRepository.findTop10ByOrderByUsageCountDesc();
    }

    public Prompt updatePrompt(Long id, Prompt promptDetails) {
        Prompt prompt = promptRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Prompt not found"));
        
        prompt.setTitle(promptDetails.getTitle());
        prompt.setTemplate(promptDetails.getTemplate());
        prompt.setCategory(promptDetails.getCategory());
        prompt.setIsPublic(promptDetails.getIsPublic());
        prompt.setUpdatedDate(LocalDateTime.now());
        
        return promptRepository.save(prompt);
    }

    public void incrementUsageCount(Long id) {
        Prompt prompt = promptRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Prompt not found"));
        prompt.setUsageCount(prompt.getUsageCount() + 1);
        promptRepository.save(prompt);
    }

    public void deletePrompt(Long id) {
        promptRepository.deleteById(id);
    }

    public Page<Prompt> getFilteredPrompts(User user, String category, String search, Boolean publicOnly, Pageable pageable) {
        boolean hasCategory = category != null && !category.isEmpty();
        boolean hasSearch = search != null && !search.isEmpty();
        boolean isPublic = publicOnly != null && publicOnly;

        // Public prompts with filters
        if (isPublic) {
            if (hasCategory && hasSearch) {
                return promptRepository.findByIsPublicTrueAndCategoryAndTitleContainingIgnoreCase(category, search, pageable);
            } else if (hasCategory) {
                return promptRepository.findByIsPublicTrueAndCategory(category, pageable);
            } else if (hasSearch) {
                return promptRepository.findByIsPublicTrueAndTitleContainingIgnoreCase(search, pageable);
            } else {
                return promptRepository.findByIsPublicTrue(pageable);
            }
        }
        
        // User prompts with filters
        if (user != null) {
            if (hasCategory && hasSearch) {
                return promptRepository.findByUserAndCategoryAndTitleContainingIgnoreCase(user, category, search, pageable);
            } else if (hasCategory) {
                return promptRepository.findByUserAndCategory(user, category, pageable);
            } else if (hasSearch) {
                return promptRepository.findByUserAndTitleContainingIgnoreCase(user, search, pageable);
            } else {
                return promptRepository.findByUser(user, pageable);
            }
        }

        // Fallback to all prompts with filters
        if (hasCategory && hasSearch) {
            return promptRepository.findByIsPublicTrueAndCategoryAndTitleContainingIgnoreCase(category, search, pageable);
        } else if (hasCategory) {
            return promptRepository.findByCategory(category, pageable);
        } else if (hasSearch) {
            return promptRepository.findByTitleContainingIgnoreCase(search, pageable);
        }

        return promptRepository.findAll(pageable);
    }
}
