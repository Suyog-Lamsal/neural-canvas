package com.example.neuralcanvas.model;

public class TextAction {
    private String type;
    private String text;
    private int x;
    private int y;
    private String font;
    private String color;
    private int size;

    public TextAction() {}
    public TextAction(String type, String text, int x, int y, String font, String color, int size) {
        this.type = type;
        this.text = text;
        this.x = x;
        this.y = y;
        this.font = font;
        this.color = color;
        this.size = size;
    }
    // Getters and setters...
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    public int getX() { return x; }
    public void setX(int x) { this.x = x; }
    public int getY() { return y; }
    public void setY(int y) { this.y = y; }
    public String getFont() { return font; }
    public void setFont(String font) { this.font = font; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public int getSize() { return size; }
    public void setSize(int size) { this.size = size; }
}