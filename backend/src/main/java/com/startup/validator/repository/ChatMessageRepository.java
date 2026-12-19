package com.startup.validator.repository;

import com.startup.validator.model.ChatMessage;
import com.startup.validator.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ChatMessageRepository extends JpaRepository<ChatMessage, Long> {
    List<ChatMessage> findByUserOrderByTimestampAsc(User user);
    void deleteByUser(User user);
}
