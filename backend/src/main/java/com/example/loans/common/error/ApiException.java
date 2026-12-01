package com.example.loans.common.error;

import org.springframework.http.HttpStatus;
import java.util.List;

public class ApiException extends RuntimeException {
    private final HttpStatus status;
    private final String code;
    private final List<ApiError.FieldError> fieldErrors;
    public ApiException(HttpStatus status, String code, String message) {
        super(message);
        this.status = status;
        this.code = code;
        this.fieldErrors = List.of();
    }
    public ApiException(HttpStatus status, String code, String message, List<ApiError.FieldError> fieldErrors) {
        super(message);
        this.status = status;
        this.code = code;
        this.fieldErrors = fieldErrors;
    }
    public HttpStatus getStatus() { return status; }
    public String getCode() { return code; }
    public List<ApiError.FieldError> getFieldErrors() { return fieldErrors; }
}
