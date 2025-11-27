package com.example.neuralcanvas.model;

public class ChatMessage {
    private String type;
    private String content;
    private String sender;

    public ChatMessage() {}
    public ChatMessage(String type, String content, String sender) {
        this.type = type;
        this.content = content;
        this.sender = sender;
    }
    // Getters and setters...
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getSender() { return sender; }
    public void setSender(String sender) { this.sender = sender; }
}