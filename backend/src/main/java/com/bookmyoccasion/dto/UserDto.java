package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.Role;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class UserDto {
    private Long id;
    private String name;
    private String email;
    private String phone;
    private Role role;
}
