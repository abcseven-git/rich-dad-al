// 个人中心模块
const ProfileModule = {
    initialized: false,

    init() {
        if (this.initialized) return;
        this.initialized = true;
        this.updateProfile();
        this.renderAchievements();
        this.bindCalculator();
    },

    updateProfile() {
        const user = App.state.user;
        
        // 更新统计
        document.getElementById('stat-days')?.textContent = user.days;
        document.getElementById('stat-concepts')?.textContent = user.conceptsCompleted.length;
        document.getElementById('stat-simulations')?.textContent = user.simulationsCompleted.length;
        document.getElementById('stat-coins')?.textContent = user.coins;

        // 更新等级
        const level = this.calculateLevel(user);
        document.getElementById('profile-level')?.textContent = level;
    },

    calculateLevel(user) {
        const concepts = user.conceptsCompleted.length;
        const sims = user.simulationsCompleted.length;
        const score = concepts * 10 + sims * 15;

        if (score >= 150) return '财务自由大师 🏆🏆🏆';
        if (score >= 100) return '投资达人 🏆🏆';
        if (score >= 50) return '理财高手 🏆';
        if (score >= 20) return '财商进阶 ⭐⭐';
        return '财商新手 ⭐';
    },

    bindCalculator() {
        const calcBtn = document.getElementById('calc-btn');
        if (!calcBtn) return;
        
        calcBtn.addEventListener('click', () => {
            const principal = parseFloat(document.getElementById('calc-principal')?.value) || 0;
            const rate = parseFloat(document.getElementById('calc-rate')?.value) || 0;
            const monthly = parseFloat(document.getElementById('calc-monthly')?.value) || 0;
            const years = parseInt(document.getElementById('calc-years')?.value) || 0;
            
            if (years <= 0) return;
            
            const monthlyRate = rate / 100 / 12;
            const months = years * 12;
            
            // 复利计算
            let total = principal;
            let totalInvested = principal;
            
            for (let i = 0; i < months; i++) {
                total = total * (1 + monthlyRate) + monthly;
                totalInvested += monthly;
            }
            
            const profit = total - totalInvested;
            const profitRate = totalInvested > 0 ? (profit / totalInvested * 100) : 0;
            
            const resultDiv = document.getElementById('calc-result');
            resultDiv.style.display = 'block';
            resultDiv.innerHTML = `
                <div class="result-metrics" style="margin-top:12px">
                    <div class="metric-box">
                        <div class="metric-value" style="font-size:18px">${Math.round(total).toLocaleString()}</div>
                        <div class="metric-label">最终资产</div>
                    </div>
                    <div class="metric-box">
                        <div class="metric-value" style="font-size:18px">${Math.round(totalInvested).toLocaleString()}</div>
                        <div class="metric-label">总投入</div>
                    </div>
                    <div class="metric-box">
                        <div class="metric-value" style="font-size:18px;color:var(--primary-light)">+${Math.round(profit).toLocaleString()}</div>
                        <div class="metric-label">投资收益</div>
                    </div>
                </div>
                <div class="report-insight" style="margin-top:12px">
                    <p>💡 复利威力：你的收益占总资产的 <strong>${profitRate.toFixed(1)}%</strong></p>
                    <p>📈 相当于每年多赚 <strong>${Math.round(profit / years).toLocaleString()}</strong> 元</p>
                </div>
            `;
        });
    },

    renderAchievements() {
        const container = document.getElementById('achievements-list');
        if (!container) return;

        const achievements = [
            { id: 'first_visit', icon: '🎉', name: '初次到访', desc: '开始使用财商教练' },
            { id: 'first_concept', icon: '📚', name: '初识财商', desc: '掌握第一个概念' },
            { id: 'half_concepts', icon: '🧠', name: '财商达人', desc: '掌握一半概念' },
            { id: 'all_concepts', icon: '🎓', name: '财商大师', desc: '掌握全部概念' },
            { id: 'first_simulation', icon: '🎮', name: '初次模拟', desc: '完成第一个决策模拟' },
            { id: 'first_diagnosis', icon: '📊', name: '自我认知', desc: '完成第一次财务诊断' }
        ];

        const userAchievements = App.state.user.achievements;

        container.innerHTML = achievements.map(ach => {
            const unlocked = userAchievements.includes(ach.id);
            return `
                <div class="achievement-badge ${unlocked ? '' : 'locked'}">
                    <span class="badge-icon">${ach.icon}</span>
                    <span>${ach.name}</span>
                </div>
            `;
        }).join('');
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (document.getElementById('profile-tab')?.classList.contains('active')) {
            ProfileModule.init();
        }
    }, 100);
});
