// 聊天模块
const ChatModule = {
    messagesContainer: null,
    input: null,
    sendBtn: null,

    init() {
        this.messagesContainer = document.getElementById('chat-messages');
        this.input = document.getElementById('chat-input');
        this.sendBtn = document.getElementById('send-btn');

        this.bindEvents();
    },

    bindEvents() {
        this.sendBtn?.addEventListener('click', () => this.sendMessage());
        
        this.input?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });

        // 快捷按钮
        document.querySelectorAll('.quick-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const topic = e.target.dataset.topic;
                const topicMap = {
                    'asset-liability': '什么是资产和负债？',
                    'cashflow': '解释一下现金流象限',
                    'passive-income': '怎么建立被动收入？',
                    'house': '现在该买房还是租房？'
                };
                const text = topicMap[topic] || topic;
                this.input.value = text;
                this.sendMessage();
            });
        });
    },

    sendMessage() {
        const text = this.input.value.trim();
        if (!text) return;

        // 添加用户消息
        this.addMessage(text, 'user');
        this.input.value = '';

        // 模拟AI思考
        this.showTyping();

        setTimeout(() => {
            this.hideTyping();
            const response = this.generateResponse(text);
            this.addMessage(response, 'system');
        }, 800 + Math.random() * 1000);
    },

    addMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        
        const avatar = type === 'user' ? '👤' : '🎩';
        
        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content"></div>
        `;
        
        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
        
        // 系统消息使用打字机效果
        if (type === 'system') {
            this.typewriterEffect(messageDiv.querySelector('.message-content'), text);
        } else {
            messageDiv.querySelector('.message-content').innerHTML = text.replace(/\n/g, '<br>');
        }
    },

    typewriterEffect(element, text, speed = 15) {
        const lines = text.split('\n');
        let lineIndex = 0;
        let charIndex = 0;
        let currentHTML = '';
        
        const type = () => {
            if (lineIndex >= lines.length) return;
            
            const line = lines[lineIndex];
            if (charIndex < line.length) {
                currentHTML += line[charIndex];
                element.innerHTML = currentHTML.replace(/\n/g, '<br>');
                charIndex++;
                this.scrollToBottom();
                setTimeout(type, speed);
            } else {
                currentHTML += '\n';
                lineIndex++;
                charIndex = 0;
                setTimeout(type, speed * 2);
            }
        };
        
        type();
    },

    showTyping() {
        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'message system';
        typingDiv.innerHTML = `
            <div class="message-avatar">🎩</div>
            <div class="message-content">
                <span class="typing">思考中<span class="dot">.</span><span class="dot">.</span><span class="dot">.</span></span>
            </div>
        `;
        this.messagesContainer.appendChild(typingDiv);
        this.scrollToBottom();
    },

    hideTyping() {
        const typing = document.getElementById('typing-indicator');
        if (typing) typing.remove();
    },

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    },

    generateResponse(input) {
        // 使用 quotes.js 中的匹配逻辑
        if (typeof matchResponse === 'function') {
            return matchResponse(input);
        }
        
        // 备用逻辑
        const lowerInput = input.toLowerCase();
        
        if (lowerInput.includes('资产') || lowerInput.includes('负债')) {
            return `资产和负债的核心区别：\n\n**资产 = 把钱放进你口袋的东西**\n**负债 = 把钱从你口袋拿走的东西**\n\n💡 记住：富人买入资产，穷人买入负债。`;
        }
        
        if (lowerInput.includes('买房') || lowerInput.includes('租房')) {
            return `买房还是租房？关键看现金流：\n\n• 自住房 = 负债（钱流出）\n• 投资房 = 资产（租金流入）\n\n如果房价过高，租房+投资可能是更好的选择。`;
        }
        
        return `这是个好问题！\n\n在《富爸爸穷爸爸》中，核心原则是：\n1. 区分资产和负债\n2. 关注现金流\n3. 先支付自己\n4. 从左象限到右象限\n\n你能告诉我更多背景吗？或者试试「财务诊断」功能！`;
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    ChatModule.init();
});
