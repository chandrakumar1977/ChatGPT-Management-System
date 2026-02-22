package com.examly.springapp.repository;

import com.examly.springapp.model.User;
import com.examly.springapp.model.UserAIPreferences;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserAIPreferencesRepository extends JpaRepository<UserAIPreferences, Long> {
    Optional<UserAIPreferences> findByUser(User user);
}
