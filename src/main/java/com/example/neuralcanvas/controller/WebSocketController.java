package com.example.neuralcanvas.controller;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.stereotype.Controller;
import com.example.neuralcanvas.model.*;

@Controller
public class WebSocketController {

    @MessageMapping("/draw")
    @SendTo("/topic/canvas")
    public DrawingAction broadcastDrawing(DrawingAction action) {
        return action;
    }

    @MessageMapping("/text")
    @SendTo("/topic/text")
    public TextAction broadcastText(TextAction action) {
        return action;
    }

    @MessageMapping("/clear")
    @SendTo("/topic/clear")
    public String clearCanvas(String message) {
        return "clear";
    }

    @MessageMapping("/chat")
    @SendTo("/topic/chat")
    public ChatMessage broadcastChat(ChatMessage message) {
        return message;
    }
}