package com.examly.springapp.exception;

public class ConversationLimitExceededException extends RuntimeException {
    
    public ConversationLimitExceededException(String message) {
        super(message);
    }
    
    public ConversationLimitExceededException(String message, Throwable cause) {
        super(message, cause);
    }
}
