// 学习模块
const LearnModule = {
    initialized: false,

    init() {
        if (this.initialized) return;
        this.initialized = true;
        this.renderConcepts();
        this.updateProgress();
    },

    renderConcepts() {
        const container = document.getElementById('concept-list');
        if (!container || !window.CONCEPTS) return;

        container.innerHTML = CONCEPTS.map(concept => {
            const completed = App.state.user.conceptsCompleted.includes(concept.id);
            return `
                <div class="concept-card ${completed ? 'completed' : ''}" data-id="${concept.id}">
                    <div class="card-icon">${concept.icon}</div>
                    <h3>${concept.title}</h3>
                    <p>${concept.subtitle}</p>
                    ${completed ? '<div class="card-status">✅ 已掌握</div>' : ''}
                </div>
            `;
        }).join('');

        // 绑定点击事件
        container.querySelectorAll('.concept-card').forEach(card => {
            card.addEventListener('click', () => {
                const id = card.dataset.id;
                this.showConceptDetail(id);
            });
        });
    },

    showConceptDetail(id) {
        const concept = CONCEPTS.find(c => c.id === id);
        if (!concept) return;

        const modal = document.getElementById('concept-modal');
        const detail = document.getElementById('concept-detail');

        const completed = App.state.user.conceptsCompleted.includes(id);

        detail.innerHTML = `
            <div class="concept-header">
                <div class="concept-icon-large">${concept.icon}</div>
                <h2>${concept.title}</h2>
                <p>${concept.subtitle}</p>
            </div>
            <div class="concept-body">
                ${concept.content}
            </div>
            <div class="concept-quiz">
                <h3>📝 小测试</h3>
                <p class="quiz-question">${concept.quiz.question}</p>
                <div class="quiz-options">
                    ${concept.quiz.options.map((opt, idx) => `
                        <button class="quiz-option" data-idx="${idx}">${opt}</button>
                    `).join('')}
                </div>
                <div class="quiz-result" style="display:none"></div>
            </div>
            ${!completed ? `
                <button class="btn-primary btn-mark-complete" data-id="${id}">
                    标记为已掌握 (+20金币)
                </button>
            ` : '<div class="completed-badge">✅ 已掌握</div>'}
        `;

        // 绑定测验选项
        detail.querySelectorAll('.quiz-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = parseInt(e.target.dataset.idx);
                const correct = idx === concept.quiz.correct;
                const resultDiv = detail.querySelector('.quiz-result');
                
                resultDiv.style.display = 'block';
                resultDiv.innerHTML = correct 
                    ? '<span style="color:var(--primary)">✅ 正确！</span>'
                    : '<span style="color:#e17055">❌ 再想想，正确答案是：' + concept.quiz.options[concept.quiz.correct] + '</span>';
                
                if (correct) {
                    App.addCoins(10);
                }
            });
        });

        // 绑定完成按钮
        detail.querySelector('.btn-mark-complete')?.addEventListener('click', () => {
            App.completeConcept(id);
            this.renderConcepts();
            this.updateProgress();
            this.showConceptDetail(id); // 刷新
        });

        modal.classList.add('active');
    },

    updateProgress() {
        const total = CONCEPTS?.length || 12;
        const completed = App.state.user.conceptsCompleted.length;
        const percent = Math.round((completed / total) * 100);

        const progressBar = document.getElementById('learn-progress');
        if (progressBar) {
            progressBar.style.width = percent + '%';
            // 添加完成动画
            if (percent === 100) {
                progressBar.style.background = 'linear-gradient(90deg, var(--primary-light), var(--accent))';
                progressBar.style.animation = 'pulse 2s infinite';
            }
        }
        
        document.getElementById('completed-count')?.textContent = completed;
        document.getElementById('total-concepts')?.textContent = total;
        
        // 更新全局统计
        if (window.ProfileModule) {
            ProfileModule.updateProfile();
        }
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    // 延迟初始化，确保App已加载
    setTimeout(() => {
        if (document.getElementById('learn-tab')?.classList.contains('active')) {
            LearnModule.init();
        }
    }, 100);
});
