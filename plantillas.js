/**
 * MÓDULO: Resta por Descomposición con PLANTILLAS (ABN)
 * Copia del módulo descomposicion.js con una diferencia: cuando con la
 * descomposición escrita no se puede restar (minuendo < sustraendo en
 * alguna columna), se abre una plantilla nueva a la derecha para escribir
 * el minuendo modificado (rompiendo). El sustraendo pasa igual.
 * Las plantillas anteriores se desplazan a la izquierda.
 * Estado propio: estadoPlant / inputActivoPlant (no toca estadoDesp).
 */

var estadoPlant = { n: 1, valores: {} };
var inputActivoPlant = null;

function resetPlantillas() {
    estadoPlant = { n: 1, valores: {} };
    inputActivoPlant = null;
}

function plPre(i) { return `p${i}-`; }
function plLetras() { return MIN >= 100 ? ['c', 'd', 'u'] : (MIN >= 10 ? ['d', 'u'] : ['u']); }
function plVal(id) { return parseInt(document.getElementById(id)?.value || 0); }
function plSuma(i, fila) { return plLetras().reduce((s, k) => s + plVal(`${plPre(i)}${fila}${k}`), 0); }

function renderPlantillas() {
    const contenedor = document.getElementById('plant-content');
    if (!contenedor) return;
    contenedor.innerHTML = '';

    // Zona desplazable: las plantillas nuevas aparecen a la derecha
    const scroller = document.createElement('div');
    scroller.id = 'plant-scroller';
    scroller.style.cssText = "width:100%; overflow:hidden; padding-bottom:10px;";
    const filaPlant = document.createElement('div');
    filaPlant.id = 'plant-fila';
    filaPlant.style.cssText = "display:flex; gap:20px; align-items:center; width:max-content;";

    for (let i = 0; i < estadoPlant.n; i++) {
        if (i > 0) {
            const flecha = document.createElement('div');
            flecha.className = 'pl-flecha';
            flecha.innerText = '➜';
            flecha.style.cssText = "font-size:2.2rem; color:var(--desp);";
            filaPlant.appendChild(flecha);
        }
        filaPlant.appendChild(plCreatePlantilla(i, i === estadoPlant.n - 1));
    }
    scroller.appendChild(filaPlant);
    contenedor.appendChild(scroller);

    // Teclado Lineal (igual que en descomposición)
    contenedor.appendChild(plCreateTecladoLineal());

    // Restaurar valores y estilos
    for (let i = 0; i < estadoPlant.n; i++) {
        const ids = [];
        ['f1', 'f2', 'fr'].forEach(f => plLetras().forEach(k => ids.push(`${plPre(i)}${f}${k}`)));
        ids.push(`${plPre(i)}f-total`);
        ids.forEach(id => {
            const input = document.getElementById(id);
            if (input && estadoPlant.valores[id] !== undefined) {
                input.value = estadoPlant.valores[id];
                input.style.borderColor = "#27AE60";
                input.style.backgroundColor = "#e8f5e9";
            }
        });
        const tot = estadoPlant.valores[`${plPre(i)}f-total`];
        if (tot) {
            const txtRes = document.getElementById(`${plPre(i)}res-final-txt`);
            if (txtRes) txtRes.innerText = tot;
        }
    }

    // Encoger el conjunto para que todas las plantillas queden a la vista
    plAjustarAncho();
    requestAnimationFrame(plAjustarAncho);

    // Foco inicial
    if (Object.keys(estadoPlant.valores).length === 0) {
        plSeleccionarCaja(`${plPre(0)}f1${plLetras()[0]}`);
    } else {
        inputActivoPlant = null;
    }
}

/* Ajuste a pantalla (compatible con Safari/iPad/iPhone):
   - En fila hacia la derecha si caben a un tamaño útil (>= 50 %).
   - Si no, una debajo de otra, ajustadas al ancho. */
function plAjustarAncho() {
    const scroller = document.getElementById('plant-scroller');
    const fila = document.getElementById('plant-fila');
    if (!scroller || !fila || !scroller.clientWidth) return;
    const disp = scroller.clientWidth;
    const flechas = fila.querySelectorAll('.pl-flecha');

    fila.style.transform = 'none';
    fila.style.flexDirection = 'row';
    flechas.forEach(f => f.innerText = '➜');
    let ancho = fila.offsetWidth;
    let factor = disp / ancho;

    if (factor < 0.5) {
        fila.style.flexDirection = 'column';
        flechas.forEach(f => f.innerText = '⬇');
        ancho = fila.offsetWidth;
        factor = disp / ancho;
    }
    factor = Math.min(1, factor);

    fila.style.transformOrigin = 'top left';
    fila.style.transform = `scale(${factor})`;
    fila.style.marginLeft = Math.max(0, (disp - ancho * factor) / 2) + 'px';
    scroller.style.height = (fila.offsetHeight * factor + 10) + 'px';
}
window.addEventListener('resize', plAjustarAncho);
window.addEventListener('orientationchange', () => setTimeout(plAjustarAncho, 300));

function plCreatePlantilla(i, esUltima) {
    const caja = document.createElement('div');
    caja.id = `plant-card-${i}`;
    caja.style.cssText = `border:3px solid ${esUltima ? 'var(--desp)' : '#ddd'}; border-radius:12px; padding:12px 16px; background:${esUltima ? '#fff' : '#fafafa'};`;

    const titulo = document.createElement('div');
    titulo.style.cssText = "font-weight:bold; color:var(--desp); margin-bottom:8px;";
    titulo.innerText = i === 0 ? 'Plantilla 1' : `Plantilla ${i + 1} 🔨`;
    caja.appendChild(titulo);

    const tabla = document.createElement('div');
    tabla.className = 'tabla-desc';
    tabla.style.cssText = "display: inline-grid; grid-template-columns: auto auto 1fr; gap: 15px; align-items: center; font-size: 1.8rem;";

    tabla.appendChild(plCreateRow(MIN, `${plPre(i)}f1`, false, i, esUltima));
    tabla.appendChild(plCreateRow(SUB, `${plPre(i)}f2`, true, i, esUltima));

    // La línea de resultado solo en la plantilla de trabajo (la última)
    if (esUltima) {
        const sep = document.createElement('div');
        sep.style.cssText = "grid-column: span 3; border-bottom: 3px solid #333; margin: 10px 0;";
        tabla.appendChild(sep);
        tabla.appendChild(plCreateResultRow(i));
    }
    caja.appendChild(tabla);
    return caja;
}

function plCreateRow(num, prefijo, conSigno, i, editable) {
    const fragment = document.createDocumentFragment();
    const dNum = document.createElement('div');
    dNum.style.fontWeight = 'bold';
    dNum.innerHTML = conSigno ? `<span style="color:#e74c3c">&#8722;</span> ${num}` : num;
    fragment.appendChild(dNum);

    const dIgual = document.createElement('div');
    dIgual.innerText = '=';
    fragment.appendChild(dIgual);

    const dInputs = document.createElement('div');
    dInputs.style.display = 'flex'; dInputs.style.gap = '8px'; dInputs.style.alignItems = 'center';

    // En plantillas nuevas el sustraendo pasa igual (no editable)
    const bloqueado = !editable || (i > 0 && prefijo.endsWith('f2'));

    if (MIN >= 100) {
        dInputs.appendChild(plCreateInput(`${prefijo}c`, 'var(--centena)', bloqueado));
        dInputs.appendChild(plCreateSymbol('+'));
    }
    if (MIN >= 10) {
        dInputs.appendChild(plCreateInput(`${prefijo}d`, 'var(--decena)', bloqueado));
        dInputs.appendChild(plCreateSymbol('+'));
    }
    dInputs.appendChild(plCreateInput(`${prefijo}u`, 'var(--unidad)', bloqueado));

    fragment.appendChild(dInputs);
    return fragment;
}

function plCreateResultRow(i) {
    const fragment = document.createDocumentFragment();
    const dRes = document.createElement('div');
    dRes.id = `${plPre(i)}res-final-txt`;
    dRes.style.cssText = "color:#27AE60; font-weight:bold;";
    dRes.innerText = "?";
    fragment.appendChild(dRes);

    fragment.appendChild(plCreateSymbol('='));

    const dInputs = document.createElement('div');
    dInputs.style.cssText = "display:flex; gap:8px; align-items:center;";
    if (MIN >= 100) {
        dInputs.appendChild(plCreateInput(`${plPre(i)}frc`, 'var(--centena)', false));
        dInputs.appendChild(plCreateSymbol('+'));
    }
    if (MIN >= 10) {
        dInputs.appendChild(plCreateInput(`${plPre(i)}frd`, 'var(--decena)', false));
        dInputs.appendChild(plCreateSymbol('+'));
    }
    dInputs.appendChild(plCreateInput(`${plPre(i)}fru`, 'var(--unidad)', false));

    dInputs.appendChild(plCreateSymbol('='));
    const finalInp = plCreateInput(`${plPre(i)}f-total`, '#333', false);
    finalInp.style.borderColor = "var(--desp)";
    finalInp.style.width = "100px";
    dInputs.appendChild(finalInp);

    fragment.appendChild(dInputs);
    return fragment;
}

function plCreateInput(id, color, bloqueado) {
    const inp = document.createElement('input');
    inp.id = id;
    inp.className = 'caja-abn';
    inp.readOnly = true;
    inp.style.cssText = `width:75px; height:60px; border:3px solid #ccc; border-radius:10px; text-align:center; font-size:1.4rem; font-weight:bold; background:white; cursor:${bloqueado ? 'default' : 'pointer'}; color:${color}; transition: 0.3s;`;
    if (!bloqueado) inp.onclick = () => plSeleccionarCaja(id);
    return inp;
}

function plCreateSymbol(char) {
    const s = document.createElement('span');
    s.innerText = char;
    s.style.cssText = "font-size:1.2rem; color:#999; font-weight:bold;";
    return s;
}

function plCreateTecladoLineal() {
    const cont = document.createElement('div');
    cont.style.cssText = "margin-top:20px; display:flex; gap:6px; justify-content:center; flex-wrap:wrap;";

    "1234567890".split('').forEach(num => {
        const btn = document.createElement('button');
        btn.innerText = num;
        btn.className = 'btn-main';
        btn.style.cssText = "background:#444; width:50px; height:55px; font-size:1.5rem;";
        btn.onclick = () => {
            if (inputActivoPlant) {
                const el = document.getElementById(inputActivoPlant);
                if (el) el.value += num;
            }
        };
        cont.appendChild(btn);
    });

    const del = document.createElement('button');
    del.innerText = "⌫";
    del.className = 'btn-main';
    del.style.cssText = "background:#E74C3C; width:65px; height:55px;";
    del.onclick = () => {
        if (inputActivoPlant) {
            const el = document.getElementById(inputActivoPlant);
            if (el) el.value = el.value.slice(0, -1);
        }
    };
    cont.appendChild(del);

    const ok = document.createElement('button');
    ok.innerText = "OK";
    ok.className = 'btn-main';
    ok.style.cssText = "background:#27AE60; width:100px; height:55px;";
    ok.onclick = plValidarPaso;
    cont.appendChild(ok);

    return cont;
}

function plSeleccionarCaja(id) {
    if (inputActivoPlant) {
        const prev = document.getElementById(inputActivoPlant);
        if (prev) prev.style.backgroundColor = (estadoPlant.valores[inputActivoPlant] !== undefined) ? "#e8f5e9" : "white";
    }
    inputActivoPlant = id;
    const current = document.getElementById(id);
    if (current) current.style.backgroundColor = "#e3f2fd";
}

function plValidarPaso() {
    const el = document.getElementById(inputActivoPlant);
    if (!el || el.value === "") return;
    const val = parseInt(el.value);
    const i = parseInt(inputActivoPlant.split('-')[0].slice(1));
    const pre = plPre(i);
    const campo = inputActivoPlant.slice(pre.length);
    let correcto = false;

    // Validación flexible (igual que descomposición)
    if (campo.startsWith('f1')) {
        if (plSuma(i, 'f1') <= MIN) correcto = true;
    }
    else if (campo.startsWith('f2')) {
        if (plSuma(i, 'f2') <= SUB) correcto = true;
    }
    else if (campo.startsWith('fr')) {
        const pos = campo.slice(-1);
        if (val === (plVal(`${pre}f1${pos}`) - plVal(`${pre}f2${pos}`))) correcto = true;
    }
    else if (campo === 'f-total') {
        if (val === (MIN - SUB)) {
            if (plSuma(i, 'f1') === MIN && plSuma(i, 'f2') === SUB) {
                correcto = true;
                document.getElementById(`${pre}res-final-txt`).innerText = val;
                fireConfetti();
                showMsg('msg-plant', 'ok', '¡Excelente! Has descompuesto y restado correctamente.');
            } else {
                showMsg('msg-plant', 'err', 'La suma de las partes no coincide con el número original.');
                return;
            }
        }
    }

    if (correcto) {
        el.style.borderColor = "#27AE60";
        el.style.backgroundColor = "#e8f5e9";
        estadoPlant.valores[inputActivoPlant] = el.value;
        if (campo.startsWith('f1') || campo.startsWith('f2')) plComprobarRotura(i);
    } else {
        el.animate([
            { transform: 'translateX(0)' },
            { transform: 'translateX(5px)' },
            { transform: 'translateX(-5px)' },
            { transform: 'translateX(0)' }
        ], { duration: 400 });
        setTimeout(() => { el.value = ''; }, 400);
    }
}

/* NUEVO: si minuendo y sustraendo están completos y en alguna columna
   no se puede restar, se abre otra plantilla a la derecha. */
function plComprobarRotura(i) {
    if (i !== estadoPlant.n - 1) return;
    const pre = plPre(i);
    const letras = plLetras();
    const completos = letras.every(k => estadoPlant.valores[`${pre}f1${k}`] !== undefined && estadoPlant.valores[`${pre}f2${k}`] !== undefined);
    if (!completos) return;

    if (plSuma(i, 'f1') !== MIN || plSuma(i, 'f2') !== SUB) {
        showMsg('msg-plant', 'err', 'La suma de las partes no coincide con el número original.');
        return;
    }

    const nombres = { c: 'centenas', d: 'decenas', u: 'unidades' };
    const falla = letras.find(k => plVal(`${pre}f1${k}`) < plVal(`${pre}f2${k}`));
    if (!falla) {
        document.getElementById('msg-plant').style.display = 'none';
        return;
    }

    // Nueva plantilla: minuendo vacío, sustraendo pasa igual
    const nueva = estadoPlant.n;
    estadoPlant.n++;
    letras.forEach(k => { estadoPlant.valores[`${plPre(nueva)}f2${k}`] = estadoPlant.valores[`${pre}f2${k}`]; });

    const m = plVal(`${pre}f1${falla}`), s = plVal(`${pre}f2${falla}`);
    renderPlantillas();
    const nuevaCaja = document.getElementById(`plant-card-${nueva}`);
    if (nuevaCaja && nuevaCaja.scrollIntoView) nuevaCaja.scrollIntoView({ behavior: 'smooth', block: 'center' });
    showMsg('msg-plant', 'err', `En las ${nombres[falla]}: de ${m} no puedo quitar ${s}. 🔨 ¡Hay que romper! Escribe el ${MIN} de otra forma en la plantilla ${nueva + 1}.`);
    plSeleccionarCaja(`${plPre(nueva)}f1${letras[0]}`);
}

/* Ayuda del PROFE (mismos textos que descomposición + rotura) */
function ayudaPlantillas() {
    if (!inputActivoPlant) return "¿Por dónde quieres empezar? Elige una casilla blanca para descomponer los números.";
    const i = parseInt(inputActivoPlant.split('-')[0].slice(1));
    const campo = inputActivoPlant.slice(plPre(i).length);
    const tipo = campo.slice(-1);

    if (campo.startsWith('f1') && i > 0) {
        return `¡Hay que romper! Cambia <b>1 centena por 10 decenas</b> o <b>1 decena por 10 unidades</b>. El número sigue siendo <b>${MIN}</b>.`;
    }
    if (campo.startsWith('f1') || campo.startsWith('f2')) {
        const numActual = campo.startsWith('f1') ? MIN : SUB;
        if (tipo === 'c') return `Mira el <b>${numActual}</b>. ¿Cuántas <b>centenas</b> tiene?`;
        if (tipo === 'd') return `En el <b>${numActual}</b>, ¿cuántas <b>decenas</b> hay?`;
        return `¿Cuántas <b>unidades</b> ves en el <b>${numActual}</b>?`;
    }
    if (campo.startsWith('fr')) return `¡A restar las piezas del mismo color! ¿Cuánto te queda?`;
    return "¡Ya casi! Suma los tres resultados verdes para saber el total.";
}
