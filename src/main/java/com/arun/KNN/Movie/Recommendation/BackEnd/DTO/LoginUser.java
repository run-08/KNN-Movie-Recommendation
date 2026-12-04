package com.arun.KNN.Movie.Recommendation.BackEnd.DTO;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Builder;

@Builder
public record LoginUser(
        @NotBlank(message = "Email must not be blank")
        @Email(message = "Please provide a valid email address")
        String email,
        @NotBlank(message = "Password must not be blank")
        @Size(min = 8, message = "Password must be at least 8 characters")
        String password
) {
}
