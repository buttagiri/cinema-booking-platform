package com.example.cinemabooking.security;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public class PasswordEncoderUtil {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        
        // Pass the password you want to hash here
        String rawPassword = args.length > 0 ? args[0] : "Vilva@123";
        
        String encodedPassword = encoder.encode(rawPassword);
        
        System.out.println("==================================================");
        System.out.println("Raw Password     : " + rawPassword);
        System.out.println("BCrypt Hash Value: " + encodedPassword);
        System.out.println("==================================================");
    }
}