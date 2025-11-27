package com.example.neuralcanvas.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class CanvasController {
    
    @GetMapping("/")
    public String index() {
        return "index";
    }
}