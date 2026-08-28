package com.example.cinemabooking;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

@SpringBootApplication
public class CinemabookingApplication {

    public static void main(String[] args) {
        SpringApplication.run(CinemabookingApplication.class, args);
    }

    @Bean
    public CommandLineRunner generateAdminHash() {
        return args -> {
            BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
            String rawPassword = "Vilva@123";
            System.out.println("==================================================");
            System.out.println("GENERATED HASH FOR " + rawPassword + " -> " + encoder.encode(rawPassword));
            System.out.println("==================================================");
        };
    }
}