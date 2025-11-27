class NeuralCanvas {
    constructor() {
        this.canvas = document.getElementById('drawingCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.isDrawing = false;
        this.currentColor = '#ff6b6b';
        this.brushSize = 10;
        this.lastX = 0;
        this.lastY = 0;
        this.currentTool = 'brush';
        this.usersOnline = 1;
        this.strokesDrawn = 0;
        this.fonts = ['Arial', 'Verdana', 'Georgia', 'Times New Roman', 'Courier New', 'Comic Sans MS', 'Impact'];
        this.currentFont = 'Arial';
        this.userId = 'User' + Math.floor(Math.random() * 1000);
        this.textElements = [];
        this.activeTextElement = null;
        this.isMoving = false;
        this.selectedElement = null;
        this.dragging = false;
        this.dragOffset = { x: 0, y: 0 };
        
        this.initCanvas();
        this.initWebSocket();
        this.initControls();
        this.initParticles();
        this.updateStats();
    }

    initCanvas() {
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        
        // Mouse events
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', () => this.handleMouseUp());
        this.canvas.addEventListener('mouseout', () => this.handleMouseUp());
        
        // Touch events
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e));
        this.canvas.addEventListener('touchmove', (e) => {
            e.preventDefault();
            this.handleTouchMove(e);
        });
        this.canvas.addEventListener('touchend', () => this.handleMouseUp());
    }

    handleMouseDown(e) {
        const pos = this.getMousePos(e);
        
        if (this.currentTool === 'select') {
            this.startSelection(pos);
        } else if (this.currentTool === 'text') {
            this.createTextElement(pos.x, pos.y);
        } else {
            this.startDrawing(pos);
        }
    }

    handleMouseMove(e) {
        const pos = this.getMousePos(e);
        
        if (this.currentTool === 'select' && this.dragging && this.selectedElement) {
            this.moveElement(pos);
        } else if (this.isDrawing && this.currentTool === 'brush') {
            this.draw(pos);
        } else if (this.isDrawing && this.currentTool === 'eraser') {
            this.erase(pos);
        }
    }

    handleMouseUp() {
        this.stopDrawing();
        this.dragging = false;
    }

    handleTouchStart(e) {
        const touch = e.touches[0];
        const pos = this.getMousePos(touch);
        
        if (this.currentTool === 'select') {
            this.startSelection(pos);
        } else if (this.currentTool === 'text') {
            this.createTextElement(pos.x, pos.y);
        } else {
            this.startDrawing(pos);
        }
    }

    handleTouchMove(e) {
        const touch = e.touches[0];
        const pos = this.getMousePos(touch);
        
        if (this.currentTool === 'select' && this.dragging && this.selectedElement) {
            this.moveElement(pos);
        } else if (this.isDrawing && this.currentTool === 'brush') {
            this.draw(pos);
        } else if (this.isDrawing && this.currentTool === 'eraser') {
            this.erase(pos);
        }
    }

    startSelection(pos) {
        this.selectedElement = this.getElementAtPosition(pos);
        if (this.selectedElement) {
            this.dragging = true;
            this.dragOffset.x = pos.x - this.selectedElement.x;
            this.dragOffset.y = pos.y - this.selectedElement.y;
            this.drawCanvas(); // Redraw to show selection
        }
    }

    moveElement(pos) {
        this.selectedElement.x = pos.x - this.dragOffset.x;
        this.selectedElement.y = pos.y - this.dragOffset.y;
        this.drawCanvas();
    }

    getElementAtPosition(pos) {
        for (let i = this.textElements.length - 1; i >= 0; i--) {
            const element = this.textElements[i];
            this.ctx.font = `${element.size}px ${element.font}`;
            const metrics = this.ctx.measureText(element.text);
            const width = metrics.width;
            const height = parseInt(element.size);
            
            if (pos.x >= element.x && pos.x <= element.x + width &&
                pos.y >= element.y - height && pos.y <= element.y) {
                return element;
            }
        }
        return null;
    }

    startDrawing(pos) {
        this.isDrawing = true;
        [this.lastX, this.lastY] = [pos.x, pos.y];
    }

    draw(pos) {
        if (!this.isDrawing) return;
        
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';
        this.ctx.lineWidth = this.brushSize;
        this.ctx.strokeStyle = this.currentColor;
        this.ctx.globalCompositeOperation = 'source-over';
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(pos.x, pos.y);
        this.ctx.stroke();
        
        // Send drawing action to other users
        const action = {
            type: 'draw',
            prevX: this.lastX,
            prevY: this.lastY,
            x: pos.x,
            y: pos.y,
            color: this.currentColor,
            brushSize: this.brushSize
        };
        
        if (this.stompClient) {
            this.stompClient.send("/app/draw", {}, JSON.stringify(action));
        }
        
        [this.lastX, this.lastY] = [pos.x, pos.y];
        this.strokesDrawn++;
        this.updateStats();
    }

    erase(pos) {
        if (!this.isDrawing) return;
        
        this.ctx.lineJoin = 'round';
        this.ctx.lineCap = 'round';
        this.ctx.lineWidth = this.brushSize;
        this.ctx.strokeStyle = 'white';
        this.ctx.globalCompositeOperation = 'destination-out';
        
        this.ctx.beginPath();
        this.ctx.moveTo(this.lastX, this.lastY);
        this.ctx.lineTo(pos.x, pos.y);
        this.ctx.stroke();
        
        [this.lastX, this.lastY] = [pos.x, pos.y];
        this.strokesDrawn++;
        this.updateStats();
    }

    createTextElement(x, y) {
        const text = prompt('Enter your text:');
        if (text && text.trim() !== '') {
            const textElement = {
                type: 'text',
                text: text,
                x: x,
                y: y,
                font: this.currentFont,
                color: this.currentColor,
                size: this.brushSize * 3
            };
            
            this.textElements.push(textElement);
            this.drawCanvas();
            
            // Send to other users
            if (this.stompClient) {
                this.stompClient.send("/app/text", {}, JSON.stringify(textElement));
            }
        }
    }

    drawCanvas() {
        // Clear canvas
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Redraw all text elements
        this.textElements.forEach(element => {
            this.ctx.font = `${element.size}px ${element.font}`;
            this.ctx.fillStyle = element.color;
            this.ctx.fillText(element.text, element.x, element.y);
            
            // Draw selection border if this element is selected
            if (this.selectedElement === element) {
                const metrics = this.ctx.measureText(element.text);
                this.ctx.strokeStyle = '#007bff';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(element.x - 5, element.y - element.size - 5, metrics.width + 10, element.size + 10);
            }
        });
    }

    drawRemote(action) {
        if (action.type === 'draw') {
            this.ctx.lineJoin = 'round';
            this.ctx.lineCap = 'round';
            this.ctx.lineWidth = action.brushSize;
            this.ctx.strokeStyle = action.color;
            this.ctx.globalCompositeOperation = 'source-over';
            
            this.ctx.beginPath();
            this.ctx.moveTo(action.prevX, action.prevY);
            this.ctx.lineTo(action.x, action.y);
            this.ctx.stroke();
        }
        
        this.strokesDrawn++;
        this.updateStats();
    }

    drawTextRemote(action) {
        this.textElements.push(action);
        this.drawCanvas();
    }

    stopDrawing() {
        this.isDrawing = false;
    }

    getMousePos(e) {
        const rect = this.canvas.getBoundingClientRect();
        return {
            x: e.clientX - rect.left,
            y: e.clientY - rect.top
        };
    }

    clearCanvas() {
        this.ctx.fillStyle = 'white';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        this.textElements = [];
        this.selectedElement = null;
        this.strokesDrawn = 0;
        this.updateStats();
        
        if (this.stompClient) {
            this.stompClient.send("/app/clear", {}, "clear");
        }
    }

    resizeCanvas() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = 600;
        this.drawCanvas();
    }

    initWebSocket() {
        this.socket = new SockJS('/ws');
        this.stompClient = Stomp.over(this.socket);
        
        this.stompClient.connect({}, (frame) => {
            console.log('Connected to collaborative canvas!');
            
            this.stompClient.subscribe('/topic/canvas', (message) => {
                const action = JSON.parse(message.body);
                this.drawRemote(action);
            });
            
            this.stompClient.subscribe('/topic/text', (message) => {
                const action = JSON.parse(message.body);
                this.drawTextRemote(action);
            });
            
            this.stompClient.subscribe('/topic/clear', () => {
                this.clearCanvas();
            });
            
            this.stompClient.subscribe('/topic/chat', (message) => {
                const chatMsg = JSON.parse(message.body);
                this.displayChatMessage(chatMsg);
            });

            this.usersOnline++;
            this.updateStats();
            this.displaySystemMessage(`${this.userId} joined the canvas!`);
        });
    }

    initControls() {
        // Color picker
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                document.querySelectorAll('.color-option').forEach(opt => opt.classList.remove('active'));
                e.target.classList.add('active');
                this.currentColor = e.target.style.backgroundColor;
                this.updateBrushPreview();
            });
        });

        // Brush size
        const brushSize = document.getElementById('brushSize');
        brushSize.addEventListener('input', (e) => {
            this.brushSize = parseInt(e.target.value);
            this.updateBrushPreview();
        });

        // Tools
        document.querySelectorAll('.tool-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.tool-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentTool = e.target.dataset.tool;
                
                // Update cursor
                const cursorMap = {
                    'brush': 'crosshair',
                    'eraser': 'crosshair',
                    'text': 'text',
                    'select': 'move',
                    'shape': 'crosshair'
                };
                this.canvas.style.cursor = cursorMap[this.currentTool] || 'default';
            });
        });

        // Font selector
        const fontSelect = document.getElementById('fontSelect');
        this.fonts.forEach(font => {
            const option = document.createElement('option');
            option.value = font;
            option.textContent = font;
            fontSelect.appendChild(option);
        });
        fontSelect.addEventListener('change', (e) => {
            this.currentFont = e.target.value;
        });

        // Clear button
        document.getElementById('clearBtn').addEventListener('click', () => {
            if (confirm('Are you sure you want to clear the entire canvas?')) {
                this.clearCanvas();
            }
        });

        // Save Art button
        document.getElementById('saveArt').addEventListener('click', () => {
            this.saveArt();
        });

        // Chat
        document.getElementById('sendChat').addEventListener('click', () => {
            this.sendChatMessage();
        });

        document.getElementById('chatMessage').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.sendChatMessage();
            }
        });

        this.updateBrushPreview();
    }

    saveArt() {
        // Create a temporary canvas for the final image with watermark
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvas.width;
        tempCanvas.height = this.canvas.height;
        const tempCtx = tempCanvas.getContext('2d');
        
        // Draw the current canvas content
        tempCtx.drawImage(this.canvas, 0, 0);
        
        // Add watermark
        tempCtx.font = '16px Arial';
        tempCtx.fillStyle = 'rgba(0, 0, 0, 0.5)';
        tempCtx.textAlign = 'right';
        tempCtx.fillText('SuyogTheGod', this.canvas.width - 10, this.canvas.height - 10);
        
        // Create download link
        const link = document.createElement('a');
        link.download = `neural-canvas-${new Date().getTime()}.png`;
        link.href = tempCanvas.toDataURL('image/png');
        link.click();
        
        this.showNotification('Art saved successfully!', 'success');
    }

    updateBrushPreview() {
        const preview = document.querySelector('.brush-preview');
        if (preview) {
            preview.style.width = `${this.brushSize * 2}px`;
            preview.style.height = `${this.brushSize * 2}px`;
            preview.style.backgroundColor = this.currentColor;
        }
    }

    sendChatMessage() {
        const input = document.getElementById('chatMessage');
        const message = input.value.trim();
        
        if (message && this.stompClient) {
            const chatMsg = {
                type: 'chat',
                content: message,
                sender: this.userId
            };
            
            this.stompClient.send("/app/chat", {}, JSON.stringify(chatMsg));
            input.value = '';
        }
    }

    displayChatMessage(chatMsg) {
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message';
        messageDiv.innerHTML = `<strong>${chatMsg.sender}:</strong> ${chatMsg.content}`;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    displaySystemMessage(message) {
        const chatMessages = document.getElementById('chatMessages');
        const messageDiv = document.createElement('div');
        messageDiv.className = 'chat-message system-message';
        messageDiv.innerHTML = `<em>${message}</em>`;
        chatMessages.appendChild(messageDiv);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    initParticles() {
        const particlesContainer = document.querySelector('.particles');
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.style.cssText = `
                position: absolute;
                width: ${Math.random() * 6 + 2}px;
                height: ${Math.random() * 6 + 2}px;
                background: ${this.getRandomColor()};
                border-radius: 50%;
                left: ${Math.random() * 100}%;
                top: ${Math.random() * 100}%;
                animation: float ${Math.random() * 10 + 10}s infinite linear;
            `;
            particlesContainer.appendChild(particle);
        }
    }

    getRandomColor() {
        const colors = ['#ff6b6b', '#feca57', '#48dbfb', '#ff9ff3', '#54a0ff', '#5f27cd'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    updateStats() {
        document.getElementById('onlineUsers').textContent = this.usersOnline;
        document.getElementById('totalStrokes').textContent = this.strokesDrawn;
        document.getElementById('activeTime').textContent = Math.floor(this.strokesDrawn / 10);
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background: ${type === 'success' ? '#2ecc71' : '#e74c3c'};
            color: white;
            border-radius: 10px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 1000;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new NeuralCanvas();
});