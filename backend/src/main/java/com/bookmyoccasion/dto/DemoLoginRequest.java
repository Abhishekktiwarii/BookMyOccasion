package com.bookmyoccasion.dto;

import com.bookmyoccasion.enums.Role;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class DemoLoginRequest {

    private Role role;
    private String email;
}
