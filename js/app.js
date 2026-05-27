// 主应用逻辑
const App = {
    state: {
        currentTab: 'chat',
        user: {
            name: '财商学习者',
            streak: 1,
            coins: 50,
            days: 1,
            conceptsCompleted: [],
            simulationsCompleted: [],
            achievements: ['first_visit']
        },
        settings: {
            reminder: true,
            darkMode: false
        }
    },

    init() {
        this.loadState();
        this.bindEvents();
        this.updateUI();
        this.showRandomQuote();
        this.checkDailyStreak();
    },

    loadState() {
        const saved = localStorage.getItem('richDadAI_state');
        if (saved) {
            this.state = { ...this.state, ...JSON.parse(saved) };
        }
    },

    saveState() {
        localStorage.setItem('richDadAI_state', JSON.stringify(this.state));
    },

    bindEvents() {
        // 启动按钮
        document.getElementById('start-btn')?.addEventListener('click', () => {
            this.showScreen('main');
            this.addAchievement('first_visit');
        });

        // 标签切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const tab = e.currentTarget.dataset.tab;
                this.switchTab(tab);
            });
        });

        // 设置
        document.getElementById('setting-reminder')?.addEventListener('change', (e) => {
            this.state.settings.reminder = e.target.checked;
            this.saveState();
        });

        document.getElementById('setting-dark')?.addEventListener('change', (e) => {
            this.state.settings.darkMode = e.target.checked;
            document.body.classList.toggle('dark-mode', e.target.checked);
            this.saveState();
        });

        // 弹窗关闭
        document.querySelectorAll('.modal-close').forEach(btn => {
            btn.addEventListener('click', () => {
                btn.closest('.modal').classList.remove('active');
            });
        });

        // 点击弹窗背景关闭
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.classList.remove('active');
            });
        });
    },

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(screenId)?.classList.add('active');
    },

    switchTab(tab) {
        this.state.currentTab = tab;

        // 更新标签按钮
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.tab === tab);
        });

        // 更新面板
        document.querySelectorAll('.tab-panel').forEach(panel => {
            panel.classList.toggle('active', panel.id === `${tab}-tab`);
        });

        // 触发标签初始化
        if (tab === 'learn' && window.LearnModule) LearnModule.init();
        if (tab === 'simulate' && window.SimulateModule) SimulateModule.init();
        if (tab === 'profile' && window.ProfileModule) ProfileModule.init();

        this.saveState();
    },

    updateUI() {
        // 更新头部数据
        document.getElementById('streak-days')?.textContent = this.state.user.streak;
        document.getElementById('coin-count')?.textContent = this.state.user.coins;

        // 更新设置
        const reminderToggle = document.getElementById('setting-reminder');
        if (reminderToggle) reminderToggle.checked = this.state.settings.reminder;

        const darkToggle = document.getElementById('setting-dark');
        if (darkToggle) {
            darkToggle.checked = this.state.settings.darkMode;
            document.body.classList.toggle('dark-mode', this.state.settings.darkMode);
        }
    },

    addCoins(amount) {
        this.state.user.coins += amount;
        document.getElementById('coin-count')?.textContent = this.state.user.coins;
        this.saveState();
    },

    addAchievement(id) {
        if (!this.state.user.achievements.includes(id)) {
            this.state.user.achievements.push(id);
            this.saveState();
        }
    },

    completeConcept(conceptId) {
        if (!this.state.user.conceptsCompleted.includes(conceptId)) {
            this.state.user.conceptsCompleted.push(conceptId);
            this.addCoins(20);
            this.addAchievement('first_concept');
            if (this.state.user.conceptsCompleted.length >= 6) {
                this.addAchievement('half_concepts');
            }
            if (this.state.user.conceptsCompleted.length >= 12) {
                this.addAchievement('all_concepts');
            }
            this.saveState();
        }
    },

    completeSimulation(scenarioId) {
        if (!this.state.user.simulationsCompleted.includes(scenarioId)) {
            this.state.user.simulationsCompleted.push(scenarioId);
            this.addCoins(30);
            this.addAchievement('first_simulation');
            this.saveState();
        }
    },

    showRandomQuote() {
        const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];
        // 显示在聊天界面顶部
        const chatMessages = document.getElementById('chat-messages');
        if (chatMessages && !document.getElementById('daily-quote')) {
            const quoteDiv = document.createElement('div');
            quoteDiv.id = 'daily-quote';
            quoteDiv.className = 'daily-quote';
            quoteDiv.innerHTML = `
                <div class="quote-icon">💡</div>
                <div class="quote-text">${quote}</div>
                <div class="quote-source">— 富爸爸语录</div>
            `;
            chatMessages.insertBefore(quoteDiv, chatMessages.firstChild);
        }
    },

    checkDailyStreak() {
        const today = new Date().toDateString();
        const lastVisit = localStorage.getItem('richDadAI_lastVisit');
        
        if (lastVisit !== today) {
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastVisit === yesterday.toDateString()) {
                // 连续访问
                this.state.user.streak++;
                this.state.user.days++;
                this.addCoins(10);
            } else if (lastVisit) {
                // 中断后重新访问
                this.state.user.streak = 1;
                this.state.user.days++;
            }
            
            localStorage.setItem('richDadAI_lastVisit', today);
            this.saveState();
            this.updateUI();
        }
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});
