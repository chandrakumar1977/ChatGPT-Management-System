package com.examly.springapp.repository;

import com.examly.springapp.model.AIModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AIModelRepository extends JpaRepository<AIModel, Long> {
    List<AIModel> findByIsActiveTrue();
    Optional<AIModel> findByModelName(String modelName);
    List<AIModel> findByProvider(String provider);
}
