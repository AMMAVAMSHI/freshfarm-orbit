package com.freshfarm.orbit.service;

import com.freshfarm.orbit.dto.response.AIChatResponse;

public interface AIService {
    AIChatResponse chat(Long customerId, String message);
}
