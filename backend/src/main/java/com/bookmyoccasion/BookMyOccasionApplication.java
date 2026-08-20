package com.bookmyoccasion;

import com.bookmyoccasion.security.JwtProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication(exclude = {UserDetailsServiceAutoConfiguration.class})
@EnableConfigurationProperties(JwtProperties.class)
public class BookMyOccasionApplication {

    public static void main(String[] args) {
        SpringApplication.run(BookMyOccasionApplication.class, args);
    }
}
