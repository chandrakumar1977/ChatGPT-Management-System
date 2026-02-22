package com.examly.springapp.repository;

import com.examly.springapp.model.Prompt;
import com.examly.springapp.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PromptRepository extends JpaRepository<Prompt, Long> {
    Page<Prompt> findByUser(User user, Pageable pageable);
    Page<Prompt> findByIsPublicTrue(Pageable pageable);
    Page<Prompt> findByCategory(String category, Pageable pageable);
    Page<Prompt> findByTitleContainingIgnoreCase(String title, Pageable pageable);
    List<Prompt> findTop10ByOrderByUsageCountDesc();
    
    // Combined filters
    Page<Prompt> findByUserAndCategory(User user, String category, Pageable pageable);
    Page<Prompt> findByUserAndTitleContainingIgnoreCase(User user, String title, Pageable pageable);
    Page<Prompt> findByUserAndCategoryAndTitleContainingIgnoreCase(User user, String category, String title, Pageable pageable);
    Page<Prompt> findByIsPublicTrueAndCategory(String category, Pageable pageable);
    Page<Prompt> findByIsPublicTrueAndTitleContainingIgnoreCase(String title, Pageable pageable);
    Page<Prompt> findByIsPublicTrueAndCategoryAndTitleContainingIgnoreCase(String category, String title, Pageable pageable);
}
