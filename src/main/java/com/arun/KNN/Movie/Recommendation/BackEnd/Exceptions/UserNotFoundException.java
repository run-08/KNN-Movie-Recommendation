package com.arun.KNN.Movie.Recommendation.BackEnd.Exceptions;

public class UserNotFoundException extends Exception {
    public UserNotFoundException(String email) {
        super(email+" not found!");
    }
}
