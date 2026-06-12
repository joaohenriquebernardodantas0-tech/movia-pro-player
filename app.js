let userState = { isLogged: false, isPremium: false, name: "", email: "" };

let planosDatabase = [
    { id: "p1", tempo: "15 dias de acesso ao MOVIA por", preco: "R$ 10/Mês" },
    { id: "p2", tempo: "30 dias de acesso ao MOVIA por", preco: "R$ 20/Mês" },
    { id: "p3", tempo: "60 dias de acesso ao MOVIA por", preco: "R$ 30/Mês" }
];

let mediaData = [
    { id: 1, title: "Interestelar", type: "Filme", year: 2014, poster: "https://image.tmdb.org/t/p/w500/gEU2QniE6E77g6vCU6A9j9644tM.jpg", favorited: false, watchedSeconds: 0, durationSeconds: 6000 },
    { id: 2, title: "Breaking Bad", type: "Série", year: 2008, poster: "https://image.tmdb.org/t/p/w500/ztkUQv6v146v6Gg1S6CgES9Zg7B.jpg", favorited: true, watchedSeconds: 0, durationSeconds: 3000 }
];

let usersDatabase = [
    { id: "101", username: "@user_inundador", email: "pedro@chat.com", ip: "192.168.1.10", status: "ativo", motivo: "Nenhum" },
    { id: "102", username: "@hacker_burlador", email: "hacker@vigarista.com", ip: "200.145.22.8", status: "ativo", motivo: "Nenhum" }
];

function openModal(id) { document.getElementById(id).style.display = 'flex'; }
function closeModal(id) { document.getElementById(id).style.display = 'none'; }

function handleAuth(event) {
    event.preventDefault();
    userState.isLogged = true;
    userState.name = document.getElementById('reg-name').value;
    updateHeader(); closeModal('login-modal'); renderCatalog();
}

function updateHeader() {
    const area = document.getElementById('auth-area');
    if(userState.isLogged) {
        let badge = userState.isPremium ? '<span class="badge-premium">VIP</span>' : '<span class="badge-trial">TESTE</span>';
        area.innerHTML = `<div><span>👤 ${userState.name}</span>${badge}</div>`;
    }
}

function salvarNovosPrecos() {
    planosDatabase[0].preco = document.getElementById('adm-p1-price').value;
    planosDatabase[1].preco = document.getElementById('adm-p2-price').value;
    planosDatabase[2].preco = document.getElementById('adm-p3-price').value;
    renderPricingTable();
    alert("Sucesso! Os novos valores já estão ativos na tabela de planos.");
}

function renderPricingTable() {
    const tbody = document.getElementById('user-pricing-table-body');
    if(!tbody) return;
    tbody.innerHTML = '';
    planosDatabase.forEach(plano => {
        tbody.innerHTML += `
            <tr>
                <td style="font-weight: 500;">${plano.tempo}</td>
                <td style="color: var(--gold-color); font-weight: bold; font-size: 16px;">${plano.preco}</td>
                <td>
                    <button class="action-btn" style="background: var(--gold-color); color: #000; font-weight: bold;" onclick="assinarPlanoFicticio('${plano.preco}')">
                        Assinar Agora
                    </button>
                </td>
            </tr>
        `;
    });
}

function assinarPlanoFicticio(valor) {
    if(!userState.isLogged) { alert("Por favor, faça login primeiro!"); openModal('login-modal'); return; }
    userState.isPremium = true; updateHeader();
    alert(`Plano assinado no valor de ${valor}!`);
}

function playInNativePlayer(id) {
    if(!userState.isLogged) { openModal('login-modal'); return; }
    const item = mediaData.find(m => m.id === id);
    if(item) {
        document.getElementById('native-player-section').classList.remove('hidden');
        document.getElementById('player-screen-title').innerText = item.title;
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function closeNativePlayer() { document.getElementById('native-player-section').classList.add('hidden'); }

function openEditMediaModal(id, event) {
    event.stopPropagation();
    const item = mediaData.find(m => m.id === id);
    if(item) {
        document.getElementById('edit-media-id').value = item.id;
        document.getElementById('edit-media-title').value = item.title;
        document.getElementById('edit-media-year').value = item.year;
        document.getElementById('edit-media-poster').value = item.poster;
        openModal('edit-media-modal');
    }
}

function saveMediaEdits(event) {
    event.preventDefault();
    const id = parseInt(document.getElementById('edit-media-id').value);
    const item = mediaData.find(m => m.id === id);
    if(item) {
        item.title = document.getElementById('edit-media-title').value;
        item.year = parseInt(document.getElementById('edit-media-year').value);
        item.poster = document.getElementById('edit-media-poster').value;
        closeModal('edit-media-modal'); renderCatalog();
    }
}

function handleHospedar(event) {
    event.preventDefault();
    mediaData.push({
        id: Date.now(), title: document.getElementById('up-title').value,
        type: document.getElementById('up-type').value, year: parseInt(document.getElementById('up-year').value),
        poster: document.getElementById('up-poster').value, favorited: false, watchedSeconds: 0, durationSeconds: 6000
    });
    event.target.reset(); switchTab('inicio');
}

function toggleFavorite(id) {
    const item = mediaData.find(m => m.id === id);
    if(item) item.favorited = !item.favorited;
    renderCatalog();
}

function switchTab(name) {
    const list = ['inicio', 'favoritos', 'watchlist', 'pagamento', 'hospedar', 'admin'];
    list.forEach(t => { document.getElementById(`tab-${t}`).classList.remove('active'); document.getElementById(`content-${t}`).classList.add('hidden'); });
    document.getElementById(`tab-${name}`).classList.add('active'); document.getElementById(`content-${name}`).classList.remove('hidden');
    if (name === 'admin') renderAdminPanel();
    if (name === 'pagamento') renderPricingTable();
    renderCatalog();
}

function handleAdminPrompt(event) {
    event.preventDefault();
    const promptText = document.getElementById('admin-prompt-input').value.toLowerCase();
    let jsonResult = {}; let acaoEfetuada = false;
    let statusDestino = "";

    if (promptText.includes("shadowban")) statusDestino = "shadowban";
    else if (promptText.includes("permanent") || promptText.includes("bane")) statusDestino = "permanent_ban";

    usersDatabase.forEach(user => {
        if (promptText.includes(user.username.toLowerCase())) {
            if (statusDestino) {
                user.status = statusDestino; user.motivo = "PROCESSADO VIA IA FICTÍCIA";
                jsonResult = { "acao": statusDestino, "alvo": user.username, "timestamp": new Date().toISOString() };
                acaoEfetuada = true;
            }
        }
    });

    if (acaoEfetuada) {
        document.getElementById('json-output-container').classList.remove('hidden');
        document.getElementById('json-output').innerText = JSON.stringify(jsonResult, null, 2);
        renderAdminPanel();
    }
    document.getElementById('admin-prompt-input').value = "";
}

function alterarStatusManual(userId, novoStatus) {
    const user = usersDatabase.find(u => u.id === userId);
    if(user) { user.status = novoStatus; user.motivo = "Alterado manualmente."; renderAdminPanel(); }
}

function renderAdminPanel() {
    const tbody = document.getElementById('admin-users-table');
    if(!tbody) return;
    tbody.innerHTML = '';
    usersDatabase.forEach(user => {
        tbody.innerHTML += `
            <tr>
                <td><strong>${user.username}</strong></td>
                <td><code>${user.ip}</code></td>
                <td><span class="status-badge status-${user.status}">${user.status}</span></td>
                <td>${user.motivo}</td>
                <td>
                    <button class="action-btn" style="background:var(--gold-color); color:#000;" onclick="alterarStatusManual('${user.id}', 'shadowban')">Shadow</button>
                    <button class="action-btn" style="background:var(--danger-color);" onclick="alterarStatusManual('${user.id}', 'permanent_ban')">Ban</button>
                </td>
            </tr>
        `;
    });
}

function renderCatalog() {
    const grids = { inicio: document.getElementById('catalog-grid'), favoritos: document.getElementById('favorites-grid'), watchlist: document.getElementById('watchlist-grid') };
    if(!grids.inicio) return;
    Object.values(grids).forEach(g => { if(g) g.innerHTML = ''; });

    mediaData.forEach(item => {
        const cardHTML = `
            <div class="media-card" onclick="playInNativePlayer(${item.id})">
                <div class="media-thumb-container">
                    <span class="card-badge-type">${item.type}</span>
                    <button class="edit-card-btn" onclick="openEditMediaModal(${item.id}, event)">⚙️</button>
                    <img src="${item.poster}" class="media-poster">
                </div>
                <div class="media-info">
                    <div class="media-title-row">${item.title}</div>
                    <div class="media-meta-row"><span>${item.year}</span></div>
                    <div style="display:flex; gap:5px;">
                        <button class="action-btn" onclick="event.stopPropagation(); toggleFavorite(${item.id})">${item.favorited ? '❤️' : '🤍'}</button>
                        <button class="action-btn" style="background:var(--primary-color); flex:1;">▶ Assistir</button>
                    </div>
                </div>
            </div>
        `;
        if(grids.inicio) grids.inicio.innerHTML += cardHTML;
        if(item.favorited && grids.favoritos) grids.favoritos.innerHTML += cardHTML;
    });
}

function obterCodigoCompletoAtualizado() {
    return "<!DOCTYPE html>\n" + document.documentElement.outerHTML;
}

function copiarCodigoFonte() {
    const codigo = obterCodigoCompletoAtualizado();
    navigator.clipboard.writeText(codigo).then(() => {
        alert("📋 Código-fonte copiado com sucesso!");
    }).catch(err => {
        alert("Erro ao copiar.");
    });
}

function baixarCodigoFonte() {
    const codigo = obterCodigoCompletoAtualizado();
    const blob = new Blob([codigo], { type: "text/html;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "index.html";
    link.click();
    URL.revokeObjectURL(link.href);
}

// Inicialização
renderCatalog();
renderPricingTable();