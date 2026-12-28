package com.staffora.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping({
        "/login",
        "/forgot-password",
        "/admin",
        "/admin/{path:[^\\.]*}",
        "/employee",
        "/employee/{path:[^\\.]*}"
    })
    public String forwardSpa() {
        return "forward:/index.html";
    }
}
