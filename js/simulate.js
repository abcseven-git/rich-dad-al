// 模拟模块
const SimulateModule = {
    initialized: false,
    currentScenario: null,
    currentStage: 0,

    init() {
        if (this.initialized) return;
        this.initialized = true;
        this.renderScenarios();
    },

    renderScenarios() {
        const container = document.getElementById('scenario-list');
        if (!container || !window.SCENARIOS) return;

        container.innerHTML = SCENARIOS.map(scenario => {
            const completed = App.state.user.simulationsCompleted.includes(scenario.id);
            return `
                <div class="scenario-card" data-id="${scenario.id}">
                    <div class="scenario-icon">${scenario.icon}</div>
                    <h3>${scenario.title}</h3>
                    <p>${scenario.desc}</p>
                    <span class="scenario-tag">${scenario.difficulty}</span>
                    ${completed ? '<span class="scenario-tag" style="background:var(--primary-light);color:white">✅ 已完成</span>' : ''}
                </div>
            `;
        }).join('');

        container.querySelectorAll('.scenario-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.dataset.id;
                this.startScenario(id);
            });
        });
    },

    startScenario(id) {
        const scenario = SCENARIOS.find(s => s.id === id);
        if (!scenario) return;

        this.currentScenario = scenario;
        this.currentStage = 0;

        this.showStage();
    },

    showStage() {
        const scenario = this.currentScenario;
        const stage = scenario.stages[this.currentStage];
        const modal = document.getElementById('simulate-modal');
        const detail = document.getElementById('simulate-detail');

        detail.innerHTML = `
            <div class="simulate-stage">
                <div class="scenario-icon" style="font-size:48px;text-align:center">${scenario.icon}</div>
                <h3>${scenario.title} - ${stage.title}</h3>
                <div class="stage-desc">${stage.desc.replace(/\n/g, '<br>')}</div>
                <div class="choice-buttons">
                    ${stage.choices.map((choice, idx) => `
                        <button class="choice-btn" data-idx="${idx}">
                            ${choice.text}
                        </button>
                    `).join('')}
                </div>
            </div>
        `;

        detail.querySelectorAll('.choice-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.target.dataset.idx);
                this.showResult(stage.choices[idx].result);
            });
        });

        modal.classList.add('active');
    },

    showResult(result) {
        const detail = document.getElementById('simulate-detail');
        const scenario = this.currentScenario;

        // 计算得分
        const score = result.score || 50;
        const scoreColor = score >= 80 ? '#2d8a3e' : score >= 60 ? '#f4a261' : '#e17055';

        detail.innerHTML = `
            <div class="simulate-result">
                <div class="result-icon">${result.icon}</div>
                <h3>${result.title}</h3>
                <div class="result-score" style="font-size:36px;font-weight:700;color:${scoreColor};margin:12px 0">
                    ${score}分
                </div>
                <div class="result-summary">${result.summary}</div>
                
                <div class="result-metrics">
                    ${result.metrics.map(m => `
                        <div class="metric-box">
                            <div class="metric-value" style="font-size:16px">${m.value}</div>
                            <div class="metric-label">${m.label}</div>
                        </div>
                    `).join('')}
                </div>

                <div class="report-insight" style="margin-top:20px">
                    <h4>💡 富爸爸点评</h4>
                    <p>${result.insight}</p>
                </div>

                <button class="btn-primary btn-large" onclick="SimulateModule.finish()" style="margin-top:20px">
                    完成模拟 (+30金币)
                </button>
            </div>
        `;

        // 记录完成
        App.completeSimulation(scenario.id);
    },

    finish() {
        document.getElementById('simulate-modal').classList.remove('active');
        this.renderScenarios();
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (document.getElementById('simulate-tab')?.classList.contains('active')) {
            SimulateModule.init();
        }
    }, 100);
});
