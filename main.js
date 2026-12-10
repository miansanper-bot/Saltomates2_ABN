// --- DECLARACIONES GLOBALES (Persistencia entre módulos) ---
var estadoDesp = {}; 
var inputActivoId = null; 

let MIN, SUB, activeTabName = "Mesa";
let mesaLeft = {c:0, d:0, u:0}, mesaRight = {c:0, d:0, u:0};
let frogPos, frogHistory = [];
let abnSub, abnMin, activeAbnInput = null;

function initGame() {
    // Captura segura de valores
    const inpMin = document.getElementById('inpMin');
    const inpSub = document.getElementById('inpSub');
    
    if(!inpMin || !inpSub) return;

    const newMin = parseInt(inpMin.value);
    const newSub = parseInt(inpSub.value);
    
    if(newSub >= newMin) { 
        alert("El sustraendo debe ser menor"); 
        return; 
    }

    MIN = newMin;
    SUB = newSub;

    // Actualizar visualizadores de texto
    if(document.getElementById('txtMinuendo')) document.getElementById('txtMinuendo').innerText = MIN;
    if(document.getElementById('txtSustraendo')) document.getElementById('txtSustraendo').innerText = SUB;

    // Reset de memoria
    estadoDesp = {}; 
    inputActivoId = null;
    
    // Inicialización de otros módulos
    mesaLeft = { c: Math.floor(MIN/100), d: Math.floor((MIN%100)/10), u: MIN%10 };
    mesaRight = { c:0, d:0, u:0 };
    
    // Disparar renders
    if(typeof renderMesa === 'function') renderMesa();
    if(typeof resetFrog === 'function') resetFrog();
    
    abnSub = SUB; abnMin = MIN;
    const abnBody = document.getElementById('abn-body');
    if(abnBody) {
        abnBody.innerHTML = `<tr style="background:#eee"><td>-</td><td>${SUB}</td><td>${MIN}</td></tr>`;
        if(typeof addAbnRow === 'function') addAbnRow();
    }

    // Ocultar mensajes
    document.querySelectorAll('.msg-box').forEach(m => m.style.display='none');
    if(document.getElementById('prof-bubble')) document.getElementById('prof-bubble').style.display = 'none';
    
    if(activeTabName === 'Desp' && typeof renderDescomposicion === 'function') renderDescomposicion();
    if(typeof resetPlantillas === 'function') resetPlantillas();
    if(activeTabName === 'Plant' && typeof renderPlantillas === 'function') renderPlantillas();
}

function randomize() {
    const selector = document.getElementById('selNivel');
    // Si no existe el selector de nivel, se usa el rango 1-999 para que arranque igualmente
    const nivel = selector ? parseInt(selector.value) : 999;
    let m, s;

    switch(nivel) {
        case 10: // 0 a 10
            m = Math.floor(Math.random() * 11);
            s = Math.floor(Math.random() * (m + 1));
            break;
        case 20: // 1 a 20
            m = Math.floor(Math.random() * 11) + 10;
            s = Math.floor(Math.random() * (m - 1)) + 1;
            break;
        case 99: // 1 a 99
            m = Math.floor(Math.random() * 80) + 15;
            s = Math.floor(Math.random() * (m - 10)) + 5;
            break;
        case 999: // 1 a 999
            m = Math.floor(Math.random() * 850) + 110;
            s = Math.floor(Math.random() * (m - 50)) + 10;
            break;
        default:
            m = 100; s = 48;
    }

    // Guardar en inputs ocultos
    document.getElementById('inpMin').value = m;
    document.getElementById('inpSub').value = s;
    
    // Iniciar
    initGame();
}

function showTab(idx, name) {
    activeTabName = name;
    document.querySelectorAll('.tab').forEach((t, i) => t.classList.toggle('active', i === idx));
    document.querySelectorAll('.view-section').forEach((v, i) => v.classList.toggle('active', i === idx));
    
    if(name === 'Rana' && typeof renderFrog === 'function') renderFrog();
    if(name === 'Desp' && typeof renderDescomposicion === 'function') renderDescomposicion(); 
    if(name === 'Mesa' && typeof renderMesa === 'function') renderMesa();
    if(name === 'Plant' && typeof renderPlantillas === 'function') renderPlantillas();
}

function refreshView() {
    if(activeTabName === 'Rana' && typeof renderFrog === 'function') renderFrog();
    if(activeTabName === 'ABN') initGame();
}

function askProfesor() {
    const txt = document.getElementById('prof-text');
    const bubble = document.getElementById('prof-bubble');
    if(!txt || !bubble) return;
    bubble.style.display = 'block';

    if (activeTabName === "Plant" && typeof ayudaPlantillas === 'function') {
        txt.innerHTML = ayudaPlantillas();
        return;
    }

    if (activeTabName === "Desp") {
        if (!inputActivoId) {
            txt.innerText = "¿Por dónde quieres empezar? Elige una casilla blanca para descomponer los números.";
            return;
        }
        const tipo = inputActivoId.slice(-1);
        if (inputActivoId.startsWith('f1') || inputActivoId.startsWith('f2')) {
            const numActual = inputActivoId.startsWith('f1') ? MIN : SUB;
            const sujeto = inputActivoId.startsWith('f1') ? "primer número" : "segundo número";
            if (tipo === 'c') txt.innerHTML = `Mira el <b>${numActual}</b>. ¿Cuántas <b>centenas</b> tiene?`;
            else if (tipo === 'd') txt.innerHTML = `En el <b>${numActual}</b>, ¿cuántas <b>decenas</b> hay?`;
            else txt.innerHTML = `¿Cuántas <b>unidades</b> ves en el <b>${numActual}</b>?`;
        } 
        else if (inputActivoId.startsWith('fr')) {
            txt.innerHTML = `¡A restar las piezas del mismo color! ¿Cuánto te queda?`;
        }
        else if (inputActivoId === 'f-total') {
            txt.innerHTML = "¡Ya casi! Suma los tres resultados verdes para saber el total.";
        }
    } else if(activeTabName === "Rana") {
        let faltan = MIN - frogPos;
        txt.innerText = faltan > 0 ? `Faltan ${faltan} para llegar a la meta.` : "¡Meta lograda!";
    } else if(activeTabName === "Mesa") {
        txt.innerText = "Arrastra las piezas o rómpelas para poder restar.";
    } else {
        txt.innerText = "Escribe cuánto quieres quitar en cada paso.";
    }
}

function showMsg(id, type, txt) {
    const el = document.getElementById(id);
    if(!el) return;
    el.className = 'msg-box ' + (type==='err'?'is-error':'is-success');
    el.innerText = txt;
    el.style.display = 'block';
}

function fireConfetti() {
    const canvas = document.getElementById('confetti-canvas');
    if(!canvas) return;
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    let p = Array.from({length:100}, () => ({x:Math.random()*canvas.width, y:Math.random()*canvas.height, c:`hsl(${Math.random()*360},70%,50%)`, v:Math.random()*5+3}));
    function draw() {
        if(p.length === 0) return;
        ctx.clearRect(0,0,canvas.width,canvas.height);
        p.forEach(i => { ctx.fillStyle=i.c; ctx.fillRect(i.x, i.y+=i.v, 6, 6); if(i.y>canvas.height) i.y=-10; });
        requestAnimationFrame(draw);
    }
    draw();
    setTimeout(() => { p=[]; ctx.clearRect(0,0,canvas.width,canvas.height); }, 3000);
}

// Iniciar con un reto al cargar
window.onload = randomize;