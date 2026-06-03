let currentUser = null;
let selectedBrother = null;
let sortBy = 'level';

const scripts = {
    greetings: [
        '欢迎各位大哥来到直播间！',
        '感谢大家来看我直播！',
        '欢迎新进来的朋友们！',
        '欢迎来到我的直播间！',
        '感谢各位大哥的支持！'
    ],
    thanks: [
        '感谢大哥的礼物！',
        '谢谢大哥的支持！',
        '大哥大气，谢谢！',
        '感谢大哥的守护！',
        '有大哥在真好！'
    ],
    interaction: [
        '大家觉得今天的妆容好看吗？',
        '喜欢我的扣1！',
        '欢迎在评论区互动！',
        '大家想听什么歌？',
        '觉得好看的点个关注！'
    ],
    gift: [
        '大哥们能不能给我送个小心心？',
        '有火箭的大哥支持一下！',
        '欢迎大家送礼物支持！',
        '谁能给我送个嘉年华？',
        '感谢大哥的礼物支持！'
    ]
};

const brotherNames = ['神秘大佬', '夜神', '王者归来', '土豪哥', '风云人物', '战神', '至尊宝', '无敌战神', '浪漫骑士', '雷霆战神'];

function init() {
    const userStr = localStorage.getItem('user');
    if (!userStr) {
        window.location.href = 'index.html';
        return;
    }
    
    currentUser = JSON.parse(userStr);
    document.getElementById('username').textContent = currentUser.username;
    
    if (currentUser.vip && currentUser.vipExpire > Date.now()) {
        document.getElementById('vip-badge').textContent = 'VIP';
        document.getElementById('vip-badge').classList.remove('expired');
    } else {
        document.getElementById('vip-badge').textContent = 'VIP已过期';
        document.getElementById('vip-badge').classList.add('expired');
        showVipModal();
    }
    
    initEventListeners();
    loadBigBrothers();
    simulateBrotherJoin();
    simulateComments();
}

function initEventListeners() {
    document.querySelectorAll('.cat-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            document.querySelectorAll('.cat-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            updateScriptDisplay(tab.dataset.category);
        });
    });
    
    document.querySelectorAll('.sort-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            sortBy = btn.dataset.sort;
            loadBigBrothers();
        });
    });
    
    document.getElementById('font-top').addEventListener('input', (e) => {
        const size = e.target.value;
        document.getElementById('font-top-value').textContent = size + 'px';
        document.querySelector('.horizontal-area').style.fontSize = size + 'px';
    });
    
    document.getElementById('font-col1').addEventListener('input', (e) => {
        const size = e.target.value;
        document.getElementById('font-col1-value').textContent = size + 'px';
        document.getElementById('col1').style.fontSize = size + 'px';
    });
    
    document.getElementById('font-col2').addEventListener('input', (e) => {
        const size = e.target.value;
        document.getElementById('font-col2-value').textContent = size + 'px';
        document.getElementById('col2').style.fontSize = size + 'px';
    });
    
    document.getElementById('font-col3').addEventListener('input', (e) => {
        const size = e.target.value;
        document.getElementById('font-col3-value').textContent = size + 'px';
        document.getElementById('col3').style.fontSize = size + 'px';
    });
    
    document.getElementById('font-col4').addEventListener('input', (e) => {
        const size = e.target.value;
        document.getElementById('font-col4-value').textContent = size + 'px';
        document.getElementById('col4').style.fontSize = size + 'px';
    });
    
    initResizers();
}

function initResizers() {
    const horizontalResizer = document.getElementById('horizontal-resizer');
    const leftPanel = document.getElementById('left-panel');
    const rightPanel = document.getElementById('right-panel');
    
    horizontalResizer.addEventListener('mousedown', (e) => {
        e.preventDefault();
        document.addEventListener('mousemove', resizeHorizontal);
        document.addEventListener('mouseup', stopResize);
    });
    
    function resizeHorizontal(e) {
        const containerWidth = document.getElementById('horizontal-area').offsetWidth;
        const leftWidth = (e.clientX / containerWidth) * 100;
        if (leftWidth > 20 && leftWidth < 80) {
            leftPanel.style.flex = `0 0 ${leftWidth}%`;
            rightPanel.style.flex = `0 0 ${100 - leftWidth}%`;
        }
    }
    
    function stopResize() {
        document.removeEventListener('mousemove', resizeHorizontal);
        document.removeEventListener('mouseup', stopResize);
    }
    
    const columnResizers = [
        { resizer: document.getElementById('resizer1'), left: document.getElementById('col1'), right: document.getElementById('col2') },
        { resizer: document.getElementById('resizer2'), left: document.getElementById('col2'), right: document.getElementById('col3') },
        { resizer: document.getElementById('resizer3'), left: document.getElementById('col3'), right: document.getElementById('col4') }
    ];
    
    columnResizers.forEach(({ resizer, left, right }) => {
        resizer.addEventListener('mousedown', (e) => {
            e.preventDefault();
            const container = document.getElementById('vertical-area');
            const containerWidth = container.offsetWidth;
            
            function resize(e) {
                const rect = container.getBoundingClientRect();
                const leftWidth = ((e.clientX - rect.left) / containerWidth) * 100;
                const rightWidth = 100 - leftWidth;
                
                if (leftWidth > 15 && rightWidth > 15) {
                    left.style.flex = `0 0 ${leftWidth}%`;
                    right.style.flex = `0 0 ${rightWidth}%`;
                }
            }
            
            document.addEventListener('mousemove', resize);
            document.addEventListener('mouseup', () => {
                document.removeEventListener('mousemove', resize);
                document.removeEventListener('mouseup', arguments.callee);
            });
        });
    });
}

function updateScriptDisplay(category) {
    const scriptList = scripts[category] || scripts.greetings;
    const randomScript = scriptList[Math.floor(Math.random() * scriptList.length)];
    document.getElementById('script-text').textContent = randomScript;
}

async function loadBigBrothers() {
    try {
        const response = await fetch(`/api/bigbrothers?sortBy=${sortBy}`);
        const data = await response.json();
        
        if (data.success && data.data.length > 0) {
            renderBrotherList(data.data);
        } else {
            generateMockBrothers();
        }
    } catch (error) {
        generateMockBrothers();
    }
}

function generateMockBrothers() {
    const brothers = [];
    brotherNames.forEach((name, index) => {
        const consumption = Math.floor(Math.random() * 100000);
        const brother = {
            id: `mock-${index}`,
            name,
            level: Math.floor(Math.random() * 50) + 1,
            totalConsumption: consumption,
            visitCount: Math.floor(Math.random() * 100),
            gifts: generateGifts(),
            joinedAt: Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)
        };
        brothers.push(brother);
    });
    
    brothers.sort((a, b) => {
        if (sortBy === 'level') return b.level - a.level;
        if (sortBy === 'consumption') return b.totalConsumption - a.totalConsumption;
        if (sortBy === 'visits') return b.visitCount - a.visitCount;
        return 0;
    });
    
    renderBrotherList(brothers);
}

function generateGifts() {
    const gifts = [];
    const giftNames = ['小心心', '玫瑰花', '火箭', '嘉年华', '飞机'];
    for (let i = 0; i < Math.floor(Math.random() * 5) + 1; i++) {
        gifts.push({
            id: `gift-${Date.now()}-${i}`,
            name: giftNames[Math.floor(Math.random() * giftNames.length)],
            count: Math.floor(Math.random() * 100) + 1,
            time: Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)
        });
    }
    return gifts;
}

function renderBrotherList(brothers) {
    const container = document.getElementById('brothers-list');
    container.innerHTML = brothers.map(brother => `
        <div class="brother-card" data-id="${brother.id}" onclick="selectBrother(this, ${JSON.stringify(brother).replace(/"/g, '&quot;')})">
            <div class="brother-name">${brother.name}</div>
            <div class="brother-level">Lv.${brother.level}</div>
            <div class="brother-stats">
                <span>🎁 ${brother.totalConsumption}</span>
                <span>👀 ${brother.visitCount}</span>
            </div>
        </div>
    `).join('');
}

function selectBrother(element, brother) {
    if (!currentUser.vip || currentUser.vipExpire <= Date.now()) {
        showVipModal();
        return;
    }
    
    document.querySelectorAll('.brother-card').forEach(card => card.classList.remove('selected'));
    element.classList.add('selected');
    selectedBrother = brother;
    
    renderBrotherDetail(brother);
    renderChatHistory(brother);
    generateAIReply(brother);
    updateStrategy(brother);
}

function renderBrotherDetail(brother) {
    const container = document.getElementById('brother-detail');
    
    const giftHtml = brother.gifts.length > 0 ? brother.gifts.map(gift => `
        <div class="gift-item">
            <span>${gift.name} x${gift.count}</span>
            <span>${formatTime(gift.time)}</span>
        </div>
    `).join('') : '<div class="gift-list">暂无记录</div>';
    
    const stageIndex = getStageIndex(brother.totalConsumption);
    
    container.innerHTML = `
        <div class="detail-card">
            <div class="detail-header">
                <span class="detail-name">${brother.name}</span>
                <span class="detail-level">Lv.${brother.level}</span>
            </div>
            <div class="detail-stats">
                <div class="stat-item">
                    <span class="stat-label">累计消费</span>
                    <span class="stat-value">${brother.totalConsumption}</span>
                </div>
                <div class="stat-item">
                    <span class="stat-label">观看次数</span>
                    <span class="stat-value">${brother.visitCount}</span>
                </div>
            </div>
            <div class="gift-history">
                <h4>礼物记录</h4>
                <div class="gift-list">${giftHtml}</div>
            </div>
            <div class="strategy-section">
                <h4>情绪递进策略</h4>
                <div class="strategy-timeline">
                    ${['破冰期', '熟悉期', '升温期', '热恋期', '稳固期'].map((stage, index) => `
                        <div class="timeline-item ${index <= stageIndex ? 'active' : ''}" data-stage="${index}">
                            <span class="stage-dot"></span>
                            <span class="stage-label">${stage}</span>
                        </div>
                    `).join('')}
                </div>
                <div class="strategy-detail">
                    <p class="strategy-suggestion">${getStrategySuggestion(brother.totalConsumption)}</p>
                    <p class="strategy-action">当前操作：${getStrategyAction(brother.totalConsumption)}</p>
                </div>
            </div>
        </div>
    `;
}

function getStageIndex(consumption) {
    if (consumption < 1000) return 0;
    if (consumption < 5000) return 1;
    if (consumption < 10000) return 2;
    if (consumption < 50000) return 3;
    return 4;
}

function getStrategySuggestion(consumption) {
    if (consumption < 1000) return '大哥刚进来，先打招呼拉近距离';
    if (consumption < 5000) return '聊聊家常，了解大哥喜好';
    if (consumption < 10000) return '大哥已对你上头，可以提礼物了';
    if (consumption < 50000) return '大哥忠诚度很高，引导升级守护';
    return '大哥已是铁杆粉丝，维护好关系';
}

function getStrategyAction(consumption) {
    if (consumption < 1000) return '主动打招呼';
    if (consumption < 5000) return '询问日常';
    if (consumption < 10000) return '推荐礼物';
    if (consumption < 50000) return '引导守护';
    return '专属感谢';
}

function renderChatHistory(brother) {
    const container = document.getElementById('chat-history');
    const mockChats = [
        { sender: brother.name, content: '主播今天真漂亮', time: Date.now() - 3600000 },
        { sender: '主播', content: '谢谢大哥夸奖！', time: Date.now() - 3500000 },
        { sender: brother.name, content: '准备送你个火箭', time: Date.now() - 3400000 },
        { sender: '主播', content: '哇，谢谢大哥！', time: Date.now() - 3300000 },
        { sender: brother.name, content: '下次带你上分', time: Date.now() - 3200000 },
        { sender: '主播', content: '好呀，大哥带我飞！', time: Date.now() - 3100000 }
    ];
    
    container.innerHTML = mockChats.map(chat => `
        <div class="chat-message ${chat.sender === brother.name ? 'brother' : 'anchor'}">
            <div class="sender">${chat.sender}</div>
            <div class="content">${chat.content}</div>
        </div>
    `).join('');
    
    container.scrollTop = container.scrollHeight;
}

function generateAIReply(brother) {
    const replies = [
        `${brother.name}大哥来了，欢迎欢迎！`,
        `感谢${brother.name}大哥的支持，么么哒！`,
        `有${brother.name}大哥在就是不一样，安全感满满！`,
        `${brother.name}大哥真的太给力了，爱你哟！`,
        `谢谢${brother.name}大哥，今晚必须给你唱首歌！`,
        `有${brother.name}大哥守护真好，我会更加努力的！`
    ];
    const randomReply = replies[Math.floor(Math.random() * replies.length)];
    document.getElementById('ai-reply-text').textContent = randomReply;
}

function updateStrategy(brother) {
    const strategyText = document.getElementById('strategy-text');
    const suggestion = getStrategySuggestion(brother.totalConsumption);
    strategyText.textContent = `策略提示：${suggestion}`;
    
    const strategyItem = document.getElementById('strategy-item');
    strategyItem.style.animation = 'none';
    setTimeout(() => {
        strategyItem.style.animation = 'strategyPulse 0.5s ease-out';
    }, 10);
}

function simulateBrotherJoin() {
    setInterval(() => {
        if (!currentUser.vip || currentUser.vipExpire <= Date.now()) return;
        
        const randomName = brotherNames[Math.floor(Math.random() * brotherNames.length)];
        const welcomeArea = document.getElementById('welcome-area');
        
        welcomeArea.innerHTML = `
            <div class="welcome-item">
                <span class="welcome-name">欢迎 ${randomName} 进入直播间！</span>
            </div>
        `;
        
        setTimeout(() => {
            addBrother(randomName);
        }, 2000);
    }, 15000);
}

function addBrother(name) {
    try {
        fetch('/api/bigbrothers/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name })
        });
    } catch (error) {
        console.log('Mock brother added');
    }
    loadBigBrothers();
}

function simulateComments() {
    const randomComments = [
        { username: '路人甲', content: '主播好漂亮！' },
        { username: '小粉丝', content: '666' },
        { username: '吃瓜群众', content: '来了来了' },
        { username: '老粉', content: '今天状态不错' },
        { username: '新观众', content: '第一次来' },
        { username: '铁粉', content: '支持主播！' },
        { username: '游客', content: '看看' },
        { username: '潜水员', content: '冒个泡' }
    ];
    
    setInterval(() => {
        if (!currentUser.vip || currentUser.vipExpire <= Date.now()) return;
        
        const randomComment = randomComments[Math.floor(Math.random() * randomComments.length)];
        addCommentToList(randomComment.username, randomComment.content);
    }, 8000);
}

function addComment() {
    const input = document.getElementById('comment-input');
    const content = input.value.trim();
    if (!content) return;
    
    addCommentToList('我', content);
    input.value = '';
    
    try {
        fetch('/api/comments/add', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: '我', content })
        });
    } catch (error) {
        console.log('Comment added');
    }
}

function addCommentToList(username, content) {
    const container = document.getElementById('comments-list');
    const aiReply = ['欢迎新朋友！', '感谢支持！', '么么哒！', '谢谢关注！', '大家一起互动起来！', '感谢陪伴！'][Math.floor(Math.random() * 6)];
    
    const commentHtml = `
        <div class="comment-item">
            <div class="comment-header">
                <span class="comment-username">${username}</span>
                <span class="comment-time">刚刚</span>
            </div>
            <div class="comment-content">${content}</div>
            <div class="comment-ai-reply">AI回复：${aiReply}</div>
        </div>
    `;
    
    container.innerHTML = commentHtml + container.innerHTML;
    
    if (container.querySelector('.comment-empty')) {
        container.querySelector('.comment-empty').remove();
    }
    
    container.scrollTop = 0;
}

function formatTime(timestamp) {
    const diff = Date.now() - timestamp;
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    if (days > 0) return `${days}天前`;
    const hours = Math.floor(diff / (60 * 60 * 1000));
    if (hours > 0) return `${hours}小时前`;
    const minutes = Math.floor(diff / (60 * 1000));
    return `${minutes}分钟前`;
}

function showVipModal() {
    document.getElementById('vip-overlay').classList.add('show');
}

function toggleSettings() {
    const panel = document.getElementById('settings-panel');
    panel.classList.toggle('show');
}

async function handleRecharge() {
    try {
        const response = await fetch('/api/recharge', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: currentUser.id })
        });
        
        const data = await response.json();
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('user', JSON.stringify(currentUser));
            document.getElementById('vip-badge').textContent = 'VIP';
            document.getElementById('vip-badge').classList.remove('expired');
            document.getElementById('vip-overlay').classList.remove('show');
            alert('充值成功！');
        }
    } catch (error) {
        currentUser.vip = true;
        currentUser.vipExpire = Date.now() + 30 * 24 * 60 * 60 * 1000;
        localStorage.setItem('user', JSON.stringify(currentUser));
        document.getElementById('vip-badge').textContent = 'VIP';
        document.getElementById('vip-badge').classList.remove('expired');
        document.getElementById('vip-overlay').classList.remove('show');
        alert('充值成功！');
    }
}

document.addEventListener('DOMContentLoaded', init);