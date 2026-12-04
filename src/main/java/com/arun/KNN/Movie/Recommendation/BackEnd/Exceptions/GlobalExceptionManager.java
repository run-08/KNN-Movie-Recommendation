package com.arun.KNN.Movie.Recommendation.BackEnd.Exceptions;

import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

@Slf4j
@RestControllerAdvice
public class GlobalExceptionManager extends Exception {
    @ExceptionHandler(exception = Exception.class)
    public Mono<ResponseEntity<ErrorResponse>> handleGenric(Exception ex, ServerWebExchange exServerWebExchange) {
        log.error(ex.getMessage());
        ErrorResponse errorResponse = ErrorResponse
                .of(
                        HttpStatus.INTERNAL_SERVER_ERROR.value(),
                        HttpStatus.INTERNAL_SERVER_ERROR.getReasonPhrase(),
                        "An Unexpected Error Occurred!",
                        exServerWebExchange.getRequest().getPath().value()
                        );
        return
                Mono.just(
                        ResponseEntity.internalServerError().body(errorResponse)
                );
    }
    @ExceptionHandler(exception = MissingRegisterUserException.class)
    public Mono<ResponseEntity<ErrorResponse>> handleMissingRequestBody(Exception ex,ServerWebExchange exServerWebExchange) {
        log.error(ex.getMessage());
        ErrorResponse errorResponse = ErrorResponse
                .of(
                        HttpStatus.BAD_REQUEST.value(),
                        HttpStatus.BAD_REQUEST.getReasonPhrase(),
                        "Request body is missing or malformed!",
                        exServerWebExchange.getRequest().getPath().value()
                );
        return
                Mono.just(
                        ResponseEntity.internalServerError().body(errorResponse)
                );
    }
    @ExceptionHandler(exception = UserAlreadyExistsException.class)
    public Mono<ResponseEntity<ErrorResponse>> handleUserAlreadyException(Exception ex,ServerWebExchange exServerWebExchange) {
        log.error(ex.getMessage());
        ErrorResponse errorResponse = ErrorResponse
                .of(
                        HttpStatus.CONFLICT.value(),
                        HttpStatus.CONFLICT.getReasonPhrase(),
                        "User Already Exists!",
                        exServerWebExchange.getRequest().getPath().value()
                );
        return
                Mono.just(
                        ResponseEntity.internalServerError().body(errorResponse)
                );
    }

    @ExceptionHandler(exception = MissingLoginUserException.class)
    public Mono<ResponseEntity<ErrorResponse>> handleMissingLoginUserException(Exception ex, ServerWebExchange exServerWebExchange) {
        log.error(ex.getMessage());
        ErrorResponse errorResponse =
                ErrorResponse.of(
                        HttpStatus.UNAUTHORIZED.value(),
                        HttpStatus.UNAUTHORIZED.getReasonPhrase(),
                        "Enter credentials",
                        exServerWebExchange.getRequest().getPath().value()
                );
        return
                Mono.just(
                        ResponseEntity.internalServerError().body(errorResponse)
                );
    }
    @ExceptionHandler(exception = UserNotFoundException.class)
    public Mono<ResponseEntity<ErrorResponse>> handleUserNotFoundException(Exception ex, ServerWebExchange exServerWebExchange) {
        log.error(ex.getMessage());
        ErrorResponse errorResponse =
                ErrorResponse.of(
                        HttpStatus.NOT_FOUND.value(),
                        HttpStatus.NOT_FOUND.getReasonPhrase(),
                        "Enter credentials",
                        exServerWebExchange.getRequest().getPath().value()
                );
        return
                Mono.just(
                        ResponseEntity.internalServerError().body(errorResponse)
                );
    }
}
