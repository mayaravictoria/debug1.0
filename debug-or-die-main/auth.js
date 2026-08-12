const SUPABASE_URL = "https://qkeynsyrquvbuyiohpwi.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFrZXluc3lycXV2YnV5aW9ocHdpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU3MzQxMzAsImV4cCI6MjEwMTMxMDEzMH0.MhXGey_X5q_8hqLNUPWqjQBFOmuRWoNmWQS0Yg0hLpE";
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ==========================================
// CONFIGURAÇÃO DE ÁUDIO (SONS DO SISTEMA)
// ==========================================
const somTrilha = new Audio('trilha_misterio.mp3');
somTrilha.loop = true;
somTrilha.volume = 0.4;

const somClique = new Audio('click_click.mp3');
somClique.volume = 0.6;

function tocarClique() {
    somClique.currentTime = 0;
    somClique.play().catch(e => console.log("Áudio pendente de clique"));
}

function iniciarMusicaFundo() {
    somTrilha.play().catch(e => console.log("Aguardando interação"));
}

// Mapeado para acessar a pasta física "imagens.png"
const BANCO_PERSONAGENS = [
    { nomeOriginal: "Daphnie", img: "imagens.png/Daphnie.png" },
    { nomeOriginal: "Maria",   img: "imagens.png/Maria.png" },
    { nomeOriginal: "Marina",  img: "imagens.png/Marina.png" },
    { nomeOriginal: "Mathias", img: "imagens.png/Mathias.png" },
    { nomeOriginal: "Mayara",  img: "imagens.png/Mayara.png" },
    { nomeOriginal: "Pablo",   img: "imagens.png/Pablo.png" },
    { nomeOriginal: "Pedro",   img: "imagens.png/Pedro.png" },
    { nomeOriginal: "Renato",   img: "imagens.png/Renato.png" }

];

const BANCO_PALAVRAS = [
    { dev: "SUPABASE", bug: "FIREBASE" },
    { dev: "JAVASCRIPT", bug: "TYPESCRIPT" },
    { dev: "VSCODE", bug: "BLOCO DE NOTAS" },
    { dev: "GITHUB", bug: "GITLAB" },
    { dev: "HTML", bug: "XML" },
    { dev: "ALGORITMO", bug: "LÓGICA" },
    { dev: "API", bug: "ENDPOINT" },
    { dev: "BACKEND", bug: "SERVIDOR" },
    { dev: "BANCO DE DADOS", bug: "SQL" },
    { dev: "CACHE", bug: "MEMÓRIA" },
    { dev: "CLOUD", bug: "NUVEM" },
    { dev: "COMPILADOR", bug: "INTERPRETADOR" },
    { dev: "CSS", bug: "ESTILO" },
    { dev: "DEBUG", bug: "ERRO" },
    { dev: "DEPLOY", bug: "PUBLICAR" },
    { dev: "DEVOPS", bug: "AUTOMAÇÃO" },
    { dev: "FRONTEND", bug: "INTERFACE" },
    { dev: "FRAMEWORK", bug: "BIBLIOTECA" },
    { dev: "GIT", bug: "VERSIONAMENTO" },
    { dev: "IDE", bug: "EDITOR" },
    { dev: "JSON", bug: "OBJETO" },
    { dev: "MACHINE LEARNING", bug: "INTELIGÊNCIA ARTIFICIAL" },
    { dev: "NODE.JS", bug: "JAVASCRIPT" },
    { dev: "OPEN SOURCE", bug: "CÓDIGO ABERTO" },
    { dev: "PHP", bug: "BACKEND" },
    { dev: "PYTHON", bug: "LINGUAGEM" },
    { dev: "REACT", bug: "FRAMEWORK" },
    { dev: "REPOSITORY", bug: "GIT" },
    { dev: "SAAS", bug: "SERVIÇO" },
    { dev: "SQL", bug: "BANCO DE DADOS" },
    { dev: "STACK", bug: "TECNOLOGIAS" },
    { dev: "TESTES AUTOMATIZADOS", bug: "QUALIDADE" },
    { dev: "TYPESCRIPT", bug: "JAVASCRIPT" },
    { dev: "UI", bug: "INTERFACE" },
    { dev: "UX", bug: "EXPERIÊNCIA" },
    { dev: "VERSIONAMENTO", bug: "GIT" },
    { dev: "WEBHOOK", bug: "NOTIFICAÇÃO" },
    { dev: "XML", bug: "DADOS" }
];


let listaJogadores = [];
let jogadorAtual = 0;
let impostorIndex = 0;
let palavraRodada = {};
let estadoRevelar = "oculto"; 
let usuarioLogadoEmail = ""; // Guarda o e-mail da sessão atual

function irParaTela(idTela) {
    ['screen-login', 'screen-menu', 'screen-tutorial', 'screen-lobby', 'screen-reveal', 'screen-game'].forEach(t => {
        document.getElementById(t).classList.add('hidden');
    });
    document.getElementById(idTela).classList.remove('hidden');
}

async function fazerLogin() {
    tocarClique();
    iniciarMusicaFundo();

    const email = document.getElementById('email').value.trim().toLowerCase();
    const password = document.getElementById('password').value;

    if (!email || !password) {
        alert("Por favor, preencha os campos de login!");
        return;
    }

    // Guarda quem está jogando agora para filtrar os logs dele
    usuarioLogadoEmail = email;

    try {
        await carregarHistorico();
    } catch(e) {
        console.log("Erro ao carregar historico.");
    }
    irParaTela('screen-menu');
}

function deslogar() {
    usuarioLogadoEmail = ""; // Limpa a sessão
    document.getElementById('email').value = "";
    document.getElementById('password').value = "";
    irParaTela('screen-login');
}

async function carregarHistorico() {
    const tbody = document.getElementById('history-rows');
    tbody.innerHTML = "";

    // FILTRO ADICIONADO: `.eq('usuario_email', usuarioLogadoEmail)`
    // Agora o banco só retorna as linhas que possuem o e-mail do usuário atual
    const { data: partidas } = await supabaseClient
        .from('historico_partidas')
        .select('*')
        .eq('usuario_email', usuarioLogadoEmail)
        .order('id', { ascending: false })
        .limit(4);

    if (partidas && partidas.length > 0) {
        partidas.forEach(p => {
            let row = `<tr>
                <td>${p.id_partida}</td>
                <td>${p.palavra}</td>
                <td style="color:#ff007f">${p.impostor}</td>
                <td>${p.resultado}</td>
            </tr>`;
            tbody.innerHTML += row;
        });
    } else {
        tbody.innerHTML = `<tr><td colspan="4" style="text-align:center; color:rgba(0,200,255,0.4)">Nenhum log encontrado para este usuário.</td></tr>`;
    }
}

function configurarLobby() {
    const qtd = parseInt(document.getElementById('select-qtd-jogadores').value);
    listaJogadores = [];
    
    const pEmbaralhados = [...BANCO_PERSONAGENS].sort(() => 0.5 - Math.random());

    for (let i = 0; i < qtd; i++) {
        const p = pEmbaralhados[i % pEmbaralhados.length];
        listaJogadores.push({ 
            nome: p.nomeOriginal, 
            avatarUrl: p.img 
        });
    }

    const grid = document.getElementById('players-grid');
    grid.innerHTML = "";

    listaJogadores.forEach((p, idx) => {
        const inicial = p.nome.charAt(0).toUpperCase(); 
        
        grid.innerHTML += `
            <div class="player-card">
                <div class="player-avatar-wrapper" id="wrapper-avatar-${idx}">
                    <img src="${p.avatarUrl}" alt="" class="pixel-avatar-img" 
                         onerror="this.style.display='none'; document.getElementById('wrapper-avatar-${idx}').innerHTML='<span class=\'avatar-fallback-text\'>${inicial}</span>';">
                </div>
                <div class="player-info-block">
                    <span style="color:#8a2be2; font-size:14px; display:block; margin-bottom:4px; text-transform: uppercase;">JOGADOR ${idx + 1}</span>
                    <input type="text" class="player-input" style="margin:0;" value="${p.nome}" oninput="listaJogadores[${idx}].nome = this.value">
                </div>
            </div>
        `;
    });

    irParaTela('screen-lobby');
}

function iniciarSorteioCartas() {
    palavraRodada = BANCO_PALAVRAS[Math.floor(Math.random() * BANCO_PALAVRAS.length)];
    impostorIndex = Math.floor(Math.random() * listaJogadores.length);
    jogadorAtual = 0;
    estadoRevelar = "oculto";
    
    configurarTelaRevelar();
    irParaTela('screen-reveal');
}

function configurarTelaRevelar() {
    const p = listaJogadores[jogadorAtual];
    document.getElementById('reveal-player-title').innerText = `VEZ DE: ${p.nome.toUpperCase()}`;
    document.getElementById('secret-word-box').innerText = "[ CLIQUE PARA CONFIRMAR IDENTIDADE ]";
    document.getElementById('secret-word-box').style.color = "#ffffff";
    document.getElementById('btn-action-reveal').innerText = "VER PALAVRA";
    estadoRevelar = "oculto";
}

function gerenciarCliqueRevelar() {
    const box = document.getElementById('secret-word-box');
    const btn = document.getElementById('btn-action-reveal');

    if (estadoRevelar === "oculto") {
        const eImpostor = (jogadorAtual === impostorIndex);
        box.innerText = eImpostor ? `BUG: ${palavraRodada.bug} (IMPOSTOR)` : `CODE: ${palavraRodada.dev}`;
        box.style.color = eImpostor ? "#ff007f" : "#00ffaa";
        
        btn.innerText = "OCULTAR E PROSSEGUIR";
        estadoRevelar = "revelado";
    } else {
        jogadorAtual++;
        if (jogadorAtual < listaJogadores.length) {
            configurarTelaRevelar();
        } else {
            irParaTela('screen-game');
        }
    }
}

async function finalizarPartida(resultado) {
    const cod = "#" + Math.floor(1000 + Math.random() * 9000);
    const impostorNome = listaJogadores[impostorIndex].nome;

    // ENVIO ATUALIZADO: Passa a coluna 'usuario_email' para atrelar a partida a quem jogou
    try {
        await supabaseClient.from('historico_partidas').insert([{
            id_partida: cod,
            palavra: palavraRodada.dev,
            impostor: impostorNome,
            resultado: resultado,
            usuario_email: usuarioLogadoEmail 
        }]);
        await carregarHistorico();
    } catch(e) {
        console.log("Erro ao salvar logs remotos.");
    }
    irParaTela('screen-menu');
}

// ==========================================
// SISTEMA DE FUNDO ANIMADO (MATRIX HACKER EFFECT)
// ==========================================
const canvas = document.getElementById('matrix-canvas');
const ctx = canvas.getContext('2d');

function ajustarTamanhoCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
ajustarTamanhoCanvas();
window.addEventListener('resize', ajustarTamanhoCanvas);

const caractersMatrix = "01ABCDEFGHIJKLMNOPQRSTUVWXYZ<>[]={}/\\*+&%$#@!".split("");
const frasesSecretas = [
    "QUEM_E_O_IMPOSTOR?", 
    "PROCURANDO_BUGS...", 
    "Mayara Victória",
    "Marina França",
    "Daphnie Louisse",
    "Maria Eduarda",
    "Trululu",
    "DEBUG_OR_DIE",
    "COMMIT_CORRUPTO", 
    "SISTEMA_INFILTRADO",
    "LET_ME_CODE"
];

const tamanhoFonte = 16;
const colunas = Math.floor(canvas.width / tamanhoFonte) + 1;
const yLinhas = Array(colunas).fill(1);
const estadoColunas = Array(colunas).fill(null);

function desenharChuvaHacker() {
    ctx.fillStyle = 'rgba(3, 5, 8, 0.12)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.font = tamanhoFonte + 'px "Share Tech Mono"';

    for (let i = 0; i < yLinhas.length; i++) {
        let texto = "";
        
        if (estadoColunas[i] === null && Math.random() > 0.995) {
            estadoColunas[i] = {
                frase: frasesSecretas[Math.floor(Math.random() * frasesSecretas.length)],
                indexChar: 0
            };
        }

        if (estadoColunas[i] !== null) {
            const infoFrase = estadoColunas[i];
            texto = infoFrase.frase.charAt(infoFrase.indexChar);
            infoFrase.indexChar++;
            
            ctx.fillStyle = '#00ff4c'; 
            
            if (infoFrase.indexChar >= infoFrase.frase.length) {
                estadoColunas[i] = null;
            }
        } else {
            texto = caractersMatrix[Math.floor(Math.random() * caractersMatrix.length)];
            ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0, 255, 170, 0.15)' : 'rgba(0, 242, 254, 0.15)';
        }

        const x = i * tamanhoFonte;
        const y = yLinhas[i] * tamanhoFonte;

        ctx.fillText(texto, x, y);

        if (y > canvas.height && Math.random() > 0.975) {
            yLinhas[i] = 0;
        }
        yLinhas[i]++;
    }
}

setInterval(desenharChuvaHacker, 80);

document.addEventListener('click', function(evento) {
    if (evento.target.tagName === 'BUTTON' || evento.target.classList.contains('btn-cyan') || evento.target.classList.contains('btn-purple')) {
        if (evento.target.getAttribute('onclick') !== 'fazerLogin()') {
            tocarClique();
        }
    }
});

