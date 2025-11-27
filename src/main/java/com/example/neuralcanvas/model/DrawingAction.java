package com.example.neuralcanvas.model;

public class DrawingAction {
    private String type;
    private int x;
    private int y;
    private int prevX;
    private int prevY;
    private String color;
    private int brushSize;

    public DrawingAction() {}
    public DrawingAction(String type, int x, int y, int prevX, int prevY, String color, int brushSize) {
        this.type = type;
        this.x = x;
        this.y = y;
        this.prevX = prevX;
        this.prevY = prevY;
        this.color = color;
        this.brushSize = brushSize;
    }
    // Getters and setters...
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public int getX() { return x; }
    public void setX(int x) { this.x = x; }
    public int getY() { return y; }
    public void setY(int y) { this.y = y; }
    public int getPrevX() { return prevX; }
    public void setPrevX(int prevX) { this.prevX = prevX; }
    public int getPrevY() { return prevY; }
    public void setPrevY(int prevY) { this.prevY = prevY; }
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    public int getBrushSize() { return brushSize; }
    public void setBrushSize(int brushSize) { this.brushSize = brushSize; }
}