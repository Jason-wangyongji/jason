const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = 8080;
const DATA_DIR = path.join(__dirname, '../data');

if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
}

function loadDatabase() {
    const dbPath = path.join(DATA_DIR, 'database.json');
    if (fs.existsSync(dbPath)) {
        return JSON.parse(fs.readFileSync(dbPath, 'utf8'));
    }
    return {
        users: [],
        bigbrothers: [],
        chatHistory: [],
        comments: []
    };
}

function saveDatabase(db) {
    fs.writeFileSync(path.join(DATA_DIR, 'database.json'), JSON.stringify(db, null, 2));
}

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function hashPassword(password) {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
}

const aiResponses = {
    greetings: [
        '欢迎XX大哥来到直播间！',
        'XX大哥来了，欢迎欢迎！',
        '哇，XX大哥驾到，直播间蓬荜生辉！',
        '欢迎XX大哥，今天准备怎么宠我呀？',
        'XX大哥好久不见，想死你了！'
    ],
    strategies: [
        { stage: '破冰期', suggestion: '大哥刚进来，先打招呼拉近距离', action: '主动打招呼' },
        { stage: '熟悉期', suggestion: '聊聊家常，了解大哥喜好', action: '询问日常' },
        { stage: '升温期', suggestion: '大哥已对你上头，可以提礼物了', action: '推荐礼物' },
        { stage: '热恋期', suggestion: '大哥忠诚度很高，引导升级守护', action: '引导守护' },
        { stage: '稳固期', suggestion: '大哥已是铁杆粉丝，维护好关系', action: '专属感谢' }
    ],
    replies: [
        '感谢大哥的支持，么么哒！',
        '大哥真的太给力了，爱你哟！',
        '有大哥在就是不一样，安全感满满！',
        '谢谢大哥，今晚必须给你唱首歌！',
        '大哥大气，太感动了！',
        '有大哥守护真好，我会更加努力的！',
        '感谢大哥的礼物，今晚为你专场！',
        '大哥对我真好，我会记住的！'
    ],
    comments: [
        '欢迎新朋友！',
        '感谢支持！',
        '么么哒！',
        '谢谢关注！',
        '大家一起互动起来！',
        '感谢陪伴！'
    ]
};

function generateAIResponse(type, context = {}) {
    const responses = aiResponses[type] || aiResponses.replies;
    const response = responses[Math.floor(Math.random() * responses.length)];
    return response.replace(/XX/g, context.name || '大哥');
}

function getStrategyByConsumption(consumption) {
    if (consumption < 1000) return aiResponses.strategies[0];
    if (consumption < 5000) return aiResponses.strategies[1];
    if (consumption < 10000) return aiResponses.strategies[2];
    if (consumption < 50000) return aiResponses.strategies[3];
    return aiResponses.strategies[4];
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;
    const query = parsedUrl.query;

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    if (pathname === '/api/register') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const db = loadDatabase();
                const existing = db.users.find(u => u.username === data.username);
                if (existing) {
                    res.writeHead(400, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, message: '用户名已存在' }));
                    return;
                }
                const user = {
                    id: generateId(),
                    username: data.username,
                    password: hashPassword(data.password),
                    vip: true,
                    vipExpire: Date.now() + 30 * 24 * 60 * 60 * 1000,
                    createdAt: Date.now()
                };
                db.users.push(user);
                saveDatabase(db);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, user: { id: user.id, username: user.username, vip: user.vip, vipExpire: user.vipExpire } }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: '服务器错误' }));
            }
        });
    } else if (pathname === '/api/login') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const db = loadDatabase();
                const user = db.users.find(u => u.username === data.username && u.password === hashPassword(data.password));
                if (!user) {
                    res.writeHead(401, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, message: '用户名或密码错误' }));
                    return;
                }
                const isVip = user.vip && user.vipExpire > Date.now();
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ 
                    success: true, 
                    user: { id: user.id, username: user.username, vip: isVip, vipExpire: user.vipExpire } 
                }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: '服务器错误' }));
            }
        });
    } else if (pathname === '/api/recharge') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const db = loadDatabase();
                const user = db.users.find(u => u.id === data.userId);
                if (!user) {
                    res.writeHead(404, { 'Content-Type': 'application/json' });
                    res.end(JSON.stringify({ success: false, message: '用户不存在' }));
                    return;
                }
                user.vip = true;
                user.vipExpire = Date.now() + 30 * 24 * 60 * 60 * 1000;
                saveDatabase(db);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, user: { id: user.id, username: user.username, vip: true, vipExpire: user.vipExpire } }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: '服务器错误' }));
            }
        });
    } else if (pathname === '/api/bigbrothers') {
        const db = loadDatabase();
        let brothers = db.bigbrothers;
        
        if (query.sortBy) {
            brothers = [...brothers].sort((a, b) => {
                if (query.sortBy === 'level') return b.level - a.level;
                if (query.sortBy === 'consumption') return b.totalConsumption - a.totalConsumption;
                if (query.sortBy === 'visits') return b.visitCount - a.visitCount;
                return 0;
            });
        }
        
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: brothers }));
    } else if (pathname === '/api/bigbrothers/add') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const db = loadDatabase();
                const brother = {
                    id: generateId(),
                    name: data.name,
                    level: Math.floor(Math.random() * 50) + 1,
                    totalConsumption: Math.floor(Math.random() * 100000),
                    visitCount: Math.floor(Math.random() * 100),
                    gifts: [],
                    joinedAt: Date.now()
                };
                for (let i = 0; i < Math.floor(Math.random() * 5); i++) {
                    brother.gifts.push({
                        id: generateId(),
                        name: ['小心心', '玫瑰花', '火箭', '嘉年华', '飞机'][Math.floor(Math.random() * 5)],
                        count: Math.floor(Math.random() * 100) + 1,
                        time: Date.now() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000)
                    });
                }
                db.bigbrothers.unshift(brother);
                saveDatabase(db);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, data: brother }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: '服务器错误' }));
            }
        });
    } else if (pathname === '/api/bigbrothers/:id'.replace(':id', query.id)) {
        const db = loadDatabase();
        const brother = db.bigbrothers.find(b => b.id === query.id);
        if (!brother) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ success: false, message: '大哥不存在' }));
            return;
        }
        const strategy = getStrategyByConsumption(brother.totalConsumption);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: { ...brother, strategy } }));
    } else if (pathname === '/api/chathistory') {
        const db = loadDatabase();
        const history = db.chatHistory.filter(c => c.brotherId === query.brotherId);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: history }));
    } else if (pathname === '/api/comments') {
        const db = loadDatabase();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, data: db.comments }));
    } else if (pathname === '/api/comments/add') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const db = loadDatabase();
                const comment = {
                    id: generateId(),
                    username: data.username,
                    content: data.content,
                    aiReply: generateAIResponse('comments'),
                    time: Date.now()
                };
                db.comments.push(comment);
                saveDatabase(db);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, data: comment }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: '服务器错误' }));
            }
        });
    } else if (pathname === '/api/ai/response') {
        let body = '';
        req.on('data', chunk => body += chunk);
        req.on('end', () => {
            try {
                const data = JSON.parse(body);
                const response = generateAIResponse(data.type || 'replies', data.context);
                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true, response }));
            } catch (e) {
                res.writeHead(500, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: false, message: '服务器错误' }));
            }
        });
    } else if (pathname === '/api/ai/strategy') {
        const consumption = parseInt(query.consumption) || 0;
        const strategy = getStrategyByConsumption(consumption);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ success: true, strategy }));
    } else {
        const filePath = path.join(__dirname, '../../client', pathname === '/' ? 'index.html' : pathname);
        fs.readFile(filePath, (err, data) => {
            if (err) {
                res.writeHead(404);
                res.end('Not Found');
                return;
            }
            const ext = path.extname(filePath);
            const contentType = {
                '.html': 'text/html',
                '.css': 'text/css',
                '.js': 'text/javascript',
                '.png': 'image/png',
                '.jpg': 'image/jpeg',
                '.gif': 'image/gif'
            }[ext] || 'text/plain';
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(data);
        });
    }
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});