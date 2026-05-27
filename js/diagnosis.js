// 财务诊断模块
const DiagnosisModule = {
    init() {
        this.bindEvents();
        this.loadSavedData();
    },

    bindEvents() {
        document.getElementById('analyze-btn')?.addEventListener('click', () => this.analyze());
    },

    analyze() {
        // 收集数据
        const income = {
            salary: parseFloat(document.getElementById('income-salary')?.value) || 0,
            side: parseFloat(document.getElementById('income-side')?.value) || 0,
            passive: parseFloat(document.getElementById('income-passive')?.value) || 0
        };

        const expense = {
            housing: parseFloat(document.getElementById('expense-housing')?.value) || 0,
            daily: parseFloat(document.getElementById('expense-daily')?.value) || 0,
            transport: parseFloat(document.getElementById('expense-transport')?.value) || 0,
            other: parseFloat(document.getElementById('expense-other')?.value) || 0
        };

        const asset = {
            cash: parseFloat(document.getElementById('asset-cash')?.value) || 0,
            investment: parseFloat(document.getElementById('asset-investment')?.value) || 0,
            property: parseFloat(document.getElementById('asset-property')?.value) || 0
        };

        const liability = parseFloat(document.getElementById('liability-total')?.value) || 0;

        // 计算
        const totalIncome = income.salary + income.side + income.passive;
        const totalExpense = expense.housing + expense.daily + expense.transport + expense.other;
        const netCashflow = totalIncome - totalExpense;
        const totalAsset = asset.cash + asset.investment + asset.property;
        const netWorth = totalAsset - liability;

        const passiveIncomeRatio = totalIncome > 0 ? (income.passive / totalIncome * 100) : 0;
        const savingsRate = totalIncome > 0 ? (netCashflow / totalIncome * 100) : 0;
        const expenseRatio = totalIncome > 0 ? (totalExpense / totalIncome * 100) : 0;

        // 评分
        let score = 50;
        if (netCashflow > 0) score += 15;
        if (passiveIncomeRatio > 20) score += 15;
        if (savingsRate > 20) score += 10;
        if (netWorth > 0) score += 10;
        if (income.passive > 0) score += 5;
        if (expenseRatio < 70) score += 5;
        score = Math.min(100, Math.max(0, score));

        // 评级
        let grade, gradeColor;
        if (score >= 80) { grade = 'A'; gradeColor = '#2d8a3e'; }
        else if (score >= 60) { grade = 'B'; gradeColor = '#f4a261'; }
        else if (score >= 40) { grade = 'C'; gradeColor = '#e17055'; }
        else { grade = 'D'; gradeColor = '#d63031'; }

        // 生成报告
        const resultDiv = document.getElementById('diagnosis-result');
        resultDiv.style.display = 'block';

        let insights = [];
        let actions = [];

        if (netCashflow <= 0) {
            insights.push('⚠️ <strong>现金流为负或零</strong>：你的支出大于或等于收入，这是财务危机的信号。');
            actions.push('立即削减非必要支出');
            actions.push('寻找增加收入的方法（副业、加薪）');
        } else {
            insights.push('✅ <strong>现金流为正</strong>：每月有结余，这是好的开始。');
        }

        if (passiveIncomeRatio < 10) {
            insights.push('📉 <strong>被动收入占比低</strong>：你几乎完全依赖主动收入（时间换钱）。一旦停止工作，收入归零。');
            actions.push('学习投资知识，从小额开始建立被动收入');
            actions.push('考虑能产生现金流的资产（出租房、分红股）');
        } else if (passiveIncomeRatio > 30) {
            insights.push('🌟 <strong>被动收入占比良好</strong>：你已经在让钱为你工作了！');
        }

        if (savingsRate < 10) {
            insights.push('💸 <strong>储蓄率偏低</strong>："先支付自己"的比例不足，难以积累资产。');
            actions.push('设定自动转账，工资到账先存10-20%');
        }

        if (netWorth < 0) {
            insights.push('🔴 <strong>净资产为负</strong>：你的负债超过资产，处于"财务水下"。');
            actions.push('制定还债计划，优先消灭高息债务');
            actions.push('停止增加新负债');
        }

        if (expense.housing / totalIncome > 0.4) {
            insights.push('🏠 <strong>住房支出占比过高</strong>：超过收入的40%，挤压了投资和储蓄空间。');
            actions.push('考虑降低住房成本（合租、搬到便宜区域）');
        }

        if (actions.length === 0) {
            actions.push('继续保持，考虑增加投资比例');
            actions.push('学习更高级的投资策略');
            actions.push('考虑B象限机会（创业、建立系统）');
        }

        resultDiv.innerHTML = `
            <div class="report-card">
                <h3>📊 财务诊断报告</h3>
                <div class="report-score">
                    <div class="score-circle">
                        <span class="score-value">${score}</span>
                        <span class="score-label">财务健康分</span>
                    </div>
                    <div class="score-grade" style="color:${gradeColor}">${grade}级</div>
                </div>
                <div class="result-metrics">
                    <div class="metric-box">
                        <div class="metric-value">${netCashflow > 0 ? '+' : ''}${netCashflow.toLocaleString()}</div>
                        <div class="metric-label">月现金流</div>
                    </div>
                    <div class="metric-box">
                        <div class="metric-value">${passiveIncomeRatio.toFixed(1)}%</div>
                        <div class="metric-label">被动收入占比</div>
                    </div>
                    <div class="metric-box">
                        <div class="metric-value">${netWorth.toLocaleString()}</div>
                        <div class="metric-label">净资产</div>
                    </div>
                </div>
            </div>

            <div class="report-card">
                <h3>💡 诊断洞察</h3>
                ${insights.map(i => `<div class="report-insight"><p>${i}</p></div>`).join('')}
            </div>

            <div class="report-card">
                <h3>🎯 行动建议</h3>
                <div class="report-insight">
                    <ul>
                        ${actions.map(a => `<li>${a}</li>`).join('')}
                    </ul>
                </div>
            </div>

            <div class="report-card">
                <h3>📈 富爸爸视角</h3>
                <div class="report-insight">
                    <p>${this.getRichDadPerspective(score, passiveIncomeRatio, netCashflow)}</p>
                </div>
            </div>

            <button class="btn-primary btn-large" onclick="DiagnosisModule.reset()">重新诊断</button>
        `;

        document.getElementById('diagnosis-form').style.display = 'none';

        // 保存数据
        this.saveData(income, expense, asset, liability);
        
        // 奖励
        App.addCoins(25);
        App.addAchievement('first_diagnosis');
    },

    getRichDadPerspective(score, passiveRatio, cashflow) {
        if (score >= 80) {
            return '你的财务状况很好！你已经走在财务自由的路上。继续增加资产，让被动收入覆盖全部支出。考虑学习更高级的B/I象限策略，加速财富积累。';
        } else if (score >= 60) {
            return '你有不错的基础，但需要优化。核心目标：提高被动收入占比，让钱为你工作。记住："先支付自己"，每月强制投资。避免 lifestyle inflation（生活方式膨胀）。';
        } else if (cashflow <= 0) {
            return '紧急状态！你的现金流为负，正在走向财务深渊。立即停止所有非必要消费，优先恢复正现金流。记住富爸爸的话："资产把钱放进你口袋，负债把钱拿走。"列出你的一切，砍掉负债，积累资产。';
        } else {
            return '你需要根本性改变。大多数人在E象限挣扎一辈子，因为他们只懂"为钱工作"。你需要：1）学习财商知识 2）控制支出 3）从小额开始投资 4）寻找建立被动收入的机会。改变从第一个行动开始。';
        }
    },

    reset() {
        document.getElementById('diagnosis-form').style.display = 'block';
        document.getElementById('diagnosis-result').style.display = 'none';
    },

    loadSavedData() {
        const saved = localStorage.getItem('richDadAI_diagnosis');
        if (!saved) return;
        
        const data = JSON.parse(saved);
        document.getElementById('income-salary').value = data.income?.salary || '';
        document.getElementById('income-side').value = data.income?.side || '';
        document.getElementById('income-passive').value = data.income?.passive || '';
        document.getElementById('expense-housing').value = data.expense?.housing || '';
        document.getElementById('expense-daily').value = data.expense?.daily || '';
        document.getElementById('expense-transport').value = data.expense?.transport || '';
        document.getElementById('expense-other').value = data.expense?.other || '';
        document.getElementById('asset-cash').value = data.asset?.cash || '';
        document.getElementById('asset-investment').value = data.asset?.investment || '';
        document.getElementById('asset-property').value = data.asset?.property || '';
        document.getElementById('liability-total').value = data.liability || '';
    },

    saveData(income, expense, asset, liability) {
        localStorage.setItem('richDadAI_diagnosis', JSON.stringify({
            income, expense, asset, liability,
            date: new Date().toISOString()
        }));
    }
};

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    DiagnosisModule.init();
});
