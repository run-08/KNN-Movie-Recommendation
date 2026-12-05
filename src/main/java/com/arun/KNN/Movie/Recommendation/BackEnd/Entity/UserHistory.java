package com.arun.KNN.Movie.Recommendation.BackEnd.Entity;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.relational.core.mapping.Column;
import org.springframework.data.relational.core.mapping.Table;

import java.time.LocalDateTime;

@Table("UserHistory")
@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class UserHistory {
    @Id
    private Long id;
    @Column("email")
    private  String email;
    @Column("movie_title")
    private String movieTitle;
    @Column("time_stamp")
    private LocalDateTime dateTime;
}
