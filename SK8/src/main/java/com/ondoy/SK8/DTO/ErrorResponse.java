package com.ondoy.SK8.DTO;

import java.util.Map;

public record ErrorResponse(
        String message,
        Map<String, String> errors
) {}
