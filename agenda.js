
'use strict';
const months=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
const days=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
const $=id=>document.getElementById(id), cap=s=>s[0].toUpperCase()+s.slice(1), esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
$('month').innerHTML=months.map((m,i)=>`<option value="${i+1}">${cap(m)}</option>`).join('');
const date=(y,m,d)=>new Date(Date.UTC(y,m-1,d)), dow=d=>(d.getUTCDay()+6)%7, ms=86400000;
function actualizarDias() {
    const anio = Number($('year').value);
    const mes = Number($('month').value);
    const diaAnterior = Number($('dia').value) || 1;

    const totalDias = date(anio, mes + 1, 0).getUTCDate();

    $('dia').innerHTML = '';

    for (let dia = 1; dia <= totalDias; dia++) {
        $('dia').innerHTML += `<option value="${dia}">${dia}</option>`;
    }

    $('dia').value = Math.min(diaAnterior, totalDias);
}

$('year').addEventListener('change', actualizarDias);
$('month').addEventListener('change', actualizarDias);

actualizarDias();
function actualizarVista() {
    const vista = $('mode').value;

    $('selectorDia').style.display =
        vista === 'sample' ? 'flex' : 'none';
}

$('mode').addEventListener('change', actualizarVista);

actualizarVista();
// ========================================
// HÁBITOS DIARIOS
// ========================================
const maximoHabitosActivos = 25;
const habitosPredeterminados = [
    "Dormir entre 7 y 9 horas",
    "Hacer ejercicio durante 30-60 minutos",
    "Alimentarme saludablemente",
    "Mantener una hidratación adecuada",
    "Descansar conscientemente",
    "Leer al menos 10 páginas",
    "Estudiar durante 30-60 minutos",
    "Desarrollar una habilidad profesional",
    "Practicar una actividad artística o creativa",
    "Planificar mis tres prioridades",
    "Realizar trabajo profundo",
    "Cumplir mis compromisos",
    "Controlar las distracciones",
    "Avanzar en mis objetivos",
    "Meditar durante 10 minutos",
    "Practicar la gratitud",
    "Cuidar mis relaciones personales",
    "Practicar la escucha activa",
    "Afrontar nuevos retos",
    "Reflexionar y aprender de mis errores",
    "Registrar y administrar mis finanzas"
];

let habitos = habitosPredeterminados.map(nombre => ({
    nombre: nombre,
    activo: true
}));
function guardarHabitos() {

    try {

        localStorage.setItem(
            'agendaPersonal_habitos',
            JSON.stringify(habitos)
        );

    } catch (error) {

        console.warn('No se pudieron guardar los hábitos:', error);

    }
}

function cargarHabitos() {

    try {

        const datosGuardados = localStorage.getItem(
            'agendaPersonal_habitos'
        );

        if (datosGuardados === null) {
            return;
        }

        const datos = JSON.parse(datosGuardados);

        const datosValidos =
            Array.isArray(datos) &&
            datos.every(habito =>
                habito !== null &&
                typeof habito === 'object' &&
                typeof habito.nombre === 'string' &&
                habito.nombre.trim().length > 0 &&
                habito.nombre.length <= 100 &&
                typeof habito.activo === 'boolean'
            );

        if (datosValidos) {

            habitos = datos;

        } else {

            console.warn('Los hábitos guardados no son válidos.');

        }

    } catch (error) {

        console.warn('No se pudieron cargar los hábitos:', error);

    }
}

cargarHabitos();
// ========================================
// GUARDADO DE LA RUTINA DIARIA
// ========================================

function guardarRutina() {

    try {

        localStorage.setItem(
            'agendaPersonal_rutina',
            $('routine').value
        );

    } catch (error) {

        console.warn('No se pudo guardar la rutina:', error);

    }
}

function cargarRutina() {

    try {

        const rutinaGuardada = localStorage.getItem(
            'agendaPersonal_rutina'
        );

        if (rutinaGuardada !== null) {

            $('routine').value = rutinaGuardada;

        }

    } catch (error) {

        console.warn('No se pudo cargar la rutina:', error);

    }
}

$('routine').addEventListener('input', guardarRutina);

cargarRutina();

function mostrarHabitos() {

    const lista = $('listaHabitos');

    lista.innerHTML = habitos.map((habito, indice) => `
        <div class="fila-habito">

            <label>
                <input
                    type="checkbox"
                    data-indice="${indice}"
                    ${habito.activo ? 'checked' : ''}
                >

                ${esc(habito.nombre)}
            </label>
            <div class="acciones-fila-habito">
            <button
                type="button"
                data-accion="editar"
                data-indice="${indice}">
                Editar
            </button>

            <button
                type="button"
                data-accion="eliminar"
                data-indice="${indice}">
                Eliminar
            </button>
            </div>
        </div>
    `).join('');

    const seleccionados = habitos.filter(
        habito => habito.activo
    ).length;

    $('contadorHabitos').textContent =
        `${seleccionados} de ${habitos.length} hábitos seleccionados ` +
        `(máximo permitido: ${maximoHabitosActivos})`;

    $('contadorHabitos').classList.toggle(
        'limite-excedido',
        seleccionados > maximoHabitosActivos
    );
    guardarHabitos();
}

mostrarHabitos();
$('listaHabitos').addEventListener('change', evento => {

    const casilla = evento.target;

    if (casilla.type === 'checkbox') {

        const indice = Number(casilla.dataset.indice);

        habitos[indice].activo = casilla.checked;

        mostrarHabitos();
    }
});
$('seleccionarTodos').addEventListener('click', () => {

    habitos.forEach(habito => {
        habito.activo = true;
    });

    mostrarHabitos();
});

$('deseleccionarTodos').addEventListener('click', () => {

    habitos.forEach(habito => {
        habito.activo = false;
    });

    mostrarHabitos();
});
function agregarNuevoHabito() {

    const nombre = $('nuevoHabito').value.trim();

    if (!nombre) {
        return;
    }

    const existe = habitos.some(habito =>
        habito.nombre.toLowerCase() === nombre.toLowerCase()
    );

    if (existe) {
        alert('Este hábito ya existe.');
        return;
    }

    habitos.push({
        nombre: nombre,
        activo: true
    });

    $('nuevoHabito').value = '';

    mostrarHabitos();
}

$('agregarHabito').addEventListener('click', agregarNuevoHabito);

$('nuevoHabito').addEventListener('keydown', evento => {

    if (evento.key === 'Enter') {
        agregarNuevoHabito();
    }
});
$('listaHabitos').addEventListener('click', evento => {

    const boton = evento.target.closest('button[data-accion]');

    if (!boton) {
        return;
    }

    const indice = Number(boton.dataset.indice);
    const accion = boton.dataset.accion;

    if (accion === 'editar') {

        const nombre = prompt(
            'Modificar hábito:',
            habitos[indice].nombre
        );

        if (nombre === null) {
            return;
        }

        const nuevoNombre = nombre.trim();

        if (!nuevoNombre || nuevoNombre.length > 100) {
            alert('Escribe un hábito de entre 1 y 100 caracteres.');
            return;
        }

        const existe = habitos.some((habito, posicion) =>
            posicion !== indice &&
            habito.nombre.toLowerCase() === nuevoNombre.toLowerCase()
        );

        if (existe) {
            alert('Este hábito ya existe.');
            return;
        }

        habitos[indice].nombre = nuevoNombre;
    }

    if (accion === 'eliminar') {

        const confirmar = confirm(
            `¿Deseas eliminar "${habitos[indice].nombre}"?`
        );

        if (!confirmar) {
            return;
        }

        habitos.splice(indice, 1);
    }

    mostrarHabitos();
});
$('restaurarHabitos').addEventListener('click', () => {

    const confirmar = confirm(
        '¿Deseas restaurar los hábitos originales? ' +
        'Se perderán las personalizaciones de hábitos.'
    );

    if (!confirmar) {
        return;
    }

    habitos = habitosPredeterminados.map(nombre => ({
        nombre: nombre,
        activo: true
    }));

    mostrarHabitos();
});

function iso(d){const t=new Date(+d);t.setUTCDate(t.getUTCDate()+3-dow(t));const y=t.getUTCFullYear();return {year:y,week:Math.floor((t-date(y,1,1))/ms/7)+1};}
const lines=n=>'<div class="line"></div>'.repeat(n), square='<span class="square"></span>', checks=n=>`<div class="checks">${square}${lines(1)}</div>`.repeat(n), blank=(w=20)=>`<span class="blank" style="width:${w}mm"></span>`, field=(s,w=20,u='')=>`${s}: ${blank(w)}${u?' '+u:''}`, sub=s=>`<div class="sub">${s}</div>`, spread=(...s)=>`<div class="spread fieldrow">${s.map(x=>`<span>${x}</span>`).join('')}</div>`, sec=(title,body,cls='')=>`<section class="section ${cls}"><h2>${title}</h2><div class="inside">${body}</div></section>`, block=(title,n,p='')=>sec(title,(p?`<div class="small">${p}</div>`:'')+lines(n),'long'), q=(s,n=2)=>`<div class="sub">${s}</div>${lines(n)}`;
function table(headers,rows,cls='',widths=[]){return `<table class="table ${cls}"><colgroup>${headers.map((_,i)=>`<col${widths[i]?` style="width:${widths[i]}"`:''}>`).join('')}</colgroup><thead><tr>${headers.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;}
let out=[],ym='';
function page(label,title,content,meta='',cls=''){out.push(`<article class="page ${cls}"><div><div class="eyebrow">Agenda personal / ${label}</div><div class="heading">${title}</div>${meta}</div><div class="content">${content}</div><div class="footer"><span>AGENDA PERSONAL / ${ym}</span><span>${out.length+1}</span></div></article>`);}
// ========================================
// PÁGINA DE HÁBITOS DIARIOS
// ========================================

function generarPaginaHabitos() {

    const habitosActivos = habitos.filter(habito => habito.activo);

    const filasHabitos = habitosActivos.map((habito, indice) => `
        <div class="habito-imprimible">

            <span class="numero-habito">
                ${indice + 1}.
            </span>

            <span class="nombre-habito">
                ${esc(habito.nombre)}
            </span>

            <span class="casilla-habito"></span>

        </div>
    `).join('');

    return `
        <section class="seccion-habitos">

            <h2>Checklist de hábitos diarios</h2>

            <p class="instrucciones-habitos">
                Marca cada hábito conforme lo completes durante el día.
            </p>

            <div class="checklist-habitos">
                ${filasHabitos || '<p>No hay hábitos seleccionados.</p>'}
            </div>

            <h2>Evaluación del cumplimiento</h2>

            <div class="resumen-habitos">

                <div>
                    <span>Hábitos programados</span>
                    <strong>${habitosActivos.length}</strong>
                </div>

                <div>
                    <span>Hábitos completados</span>
                    <strong>_____</strong>
                </div>

                <div>
                    <span>Cumplimiento</span>
                    <strong>_____ %</strong>
                </div>

            </div>

            <h2>Observaciones y oportunidades de mejora</h2>

            ${lines(4)}

        </section>
    `;
}
function daily(d,y,m,routine){const dt=date(y,m,d),title=`${days[dow(dt)]} ${d} de ${months[m-1]} de ${y}`,total=(date(y+1,1,1)-date(y,1,1))/ms,ordinal=(dt-date(y,1,1))/ms+1,iw=iso(dt),meta=`<div class="meta"><span>Semana ISO ${iw.week}${iw.year!==y?' / '+iw.year:''}</span><span>Día ${ordinal} de ${total}</span><span>${total-ordinal} días restantes</span></div>`;
const agenda=sec('01 / Agenda diaria',sub('Tres prioridades')+checks(3)+table(['Hora','Actividad'],routine.map(([h,a])=>[esc(h),square+esc(a)]),'schedule',['15%','85%'])+`<div class="pair"><div>${sub('Pendientes sin horario')}${checks(2)}</div><div>${sub('No completadas / reprogramar')}${checks(2)}</div></div>`);
const moves=n=>table(['Concepto','Categoría','Importe ($)'],Array.from({length:n},()=>['','','']),'money',['58%','26%','16%']);
const finance=sec('02 / Registro financiero diario (MXN)',spread('<b>Ingresos</b>',field('Total: $',23).replace(' $:',' $'))+moves(5)+spread('<b>Egresos</b>',field('Total: $',23).replace(' $:',' $'))+moves(12)+`<div class="fieldrow"><b>Balance (ingresos − egresos):</b> $ ${blank(30)}</div>`+sub('Otros movimientos (no sumar al balance)')+spread(field('Ahorro neto: $',15).replace(' $:',' $'),field('Inversión neta: $',15).replace(' $:',' $'),field('Deuda (capital neto): $',15).replace(' $:',' $'))+`<div class="note">Ahorro/inversión: + aportación, − retiro. Deuda: + capital recibido, − capital pagado. Registra intereses en ingresos/egresos.</div><div class="fieldrow"><b>Observaciones:</b> ${blank(112)}</div>`);
// PÁGINA 1: PLANIFICACIÓN DIARIA
page('Planificación diaria', title, agenda, meta, 'daily-planning');

// PÁGINA 2: HÁBITOS DIARIOS
page(
    'Hábitos diarios',
    title,
    generarPaginaHabitos(),
    meta,
    'daily-habits'
);

// PÁGINA 3: FINANZAS PERSONALES
page('Finanzas personales', title, finance, meta, 'daily-finance');
const indicators=['Calidad del sueño','Nivel de energía','Estado de ánimo','Sensación de salud','Concentración','Nivel de estrés','Calidad de la alimentación'];
const personal = sec(
    '03 / Registro personal diario',

    sub('Sueño') +

    spread(
        field('Hora de dormir'),
        field('Hora de despertar')
    ) +

    spread(
        field('Horas de sueño'),
        field('Despertares')
    ) +

    sub('Estado físico y emocional') +

    table(
        ['Indicador', '1', '2', '3', '4', '5'],
        indicators.map(s => [
            s,
            ...Array(5).fill('<span class="circle"></span>')
        ]),
        'rating',
        ['60%', '8%', '8%', '8%', '8%', '8%']
    ) +

    `<div class="note">
        1 = muy bajo; 5 = muy alto.
        En estrés, 5 indica estrés muy elevado.
    </div>` +

    sub('Seguimiento de salud') +

    spread(
        field('Peso', 17, 'kg'),
        field('Agua', 17, 'L'),
        field('Meditación', 17, 'min')
    ) +

    spread(
        field('Lectura o estudio', 20, 'min'),
        field('Alimentación / notas', 45)
    ) +

    sub('Ejercicio') +

    spread(
        field('Duración', 26),
        field('Intensidad', 30)
    ) +

    q('¿Cómo me sentí durante y después del ejercicio?') +

    q('Molestias físicas o síntomas:')
);
const reflection=sec('04 / Reflexión personal',['¿Qué hice bien hoy?','¿Qué puedo mejorar?','¿Qué aprendí hoy?','¿Qué disfruté hoy?','Observaciones / intención para mañana:'].map(s=>'<div>'+q(s)+'</div>').join(''),'reflection');
page('Bienestar y reflexión', title, personal + reflection, meta, 'daily-wellbeing');}
function annual(y){page('Dirección anual',`Objetivos de ${y}`,block('Visión del año',4,'¿Cómo quiero que sea mi vida al finalizar el año?')+block('Salud y bienestar',4,'Resultados y hábitos que quiero construir.')+block('Trabajo y proyectos',4,'Metas profesionales, proyectos y aprendizaje.')+block('Finanzas personales',4,'Ahorro, inversión, deudas y estabilidad.')+block('Vida personal y relaciones',4,'Tiempo personal, familia, música y experiencias.'));page('Dirección anual','Plan de acción anual',block('Mis tres objetivos principales',5)+['Primer','Segundo','Tercer','Cuarto'].map(s=>block(s+' trimestre',4,'Acciones y resultados medibles.')).join(''));}
function monthly(y,m,n){const off=dow(date(y,m,1)),rows=Math.ceil((off+n)/7);let cells='';for(let i=0;i<rows*7;i++){const d=i-off+1;if(i%7===0)cells+='<tr>';cells+=d<1||d>n?'<td class="empty"></td>':`<td>${d}</td>`;if(i%7===6)cells+='</tr>';}page('Vista mensual',`${cap(months[m-1])} de ${y}`,`<table class="calendar"><thead><tr>${['Lun','Mar','Mié','Jue','Vie','Sáb','Dom'].map(s=>`<th>${s}</th>`).join('')}</tr></thead><tbody>${cells}</tbody></table>`+block('Fechas y compromisos importantes',5)+block('Recordatorios del mes',4));page('Dirección mensual',`Objetivos de ${months[m-1]}`,block('Tres resultados prioritarios',5)+block('Trabajo, proyectos y aprendizaje',4)+block('Salud, ejercicio y hábitos',4)+block('Finanzas: ahorro, inversión y deudas',4)+block('Vida personal y bienestar',4));}
function weekly(y,m,a,b){const i=iso(date(y,m,a)),w=`Semana ISO ${i.week} / ${i.year}`,title=`${a} al ${b} de ${months[m-1]}`;page('Planificación semanal / '+w,title,block('Tres prioridades de la semana',5)+sec('Plan por día','<div class="small">Utiliza solo los días incluidos en el intervalo de esta semana.</div>'+table(['Día','Plan'],days.map((s,j)=>{const d=a+j-dow(date(y,m,a));return [d>=a&&d<=b?`${s} ${d}`:s+' —',''];}),'weekplan',['24%','76%']))+block('Compromisos, obstáculos y preparación',3));page('Evaluación semanal / '+w,title,sec('Indicadores de la semana',spread(field('Días de ejercicio'),field('Promedio de sueño',20,'h'))+spread(field('Días de meditación'),field('Días de lectura / estudio'))+spread(field('Ingresos $'),field('Egresos $'),field('Balance $')))+block('Logros y prioridades completadas',5)+block('¿Qué funcionó bien?',4)+block('¿Qué no funcionó y por qué?',4)+block('Ajustes para la siguiente semana',4));}
function close(m){page('Cierre mensual',`Resumen financiero de ${months[m-1]}`,sec('Totales del mes',spread(field('Ingresos totales $',30),field('Egresos totales $',30))+spread(field('Balance (ingresos − egresos) $',40))+spread(field('Ahorro neto $',30),field('Inversión neta $',30))+spread(field('Préstamos / deuda (capital neto) $',35)))+sec('Egresos por categoría',table(['Categoría','Presupuesto','Real'],['Alimentación','Transporte','Vivienda y servicios','Salud','Educación y proyectos','Entretenimiento','Otros'].map(s=>[s,'','']),'money',['55%','23%','22%']))+block('Decisiones financieras y gastos a reducir',5)+block('Metas financieras para el próximo mes',4));page('Cierre mensual',`Evaluación personal de ${months[m-1]}`,sec('Indicadores mensuales',spread(field('Sueño promedio',20,'h'),field('Agua promedio',20,'L'))+spread(field('Días de ejercicio'),field('Días de meditación'))+spread(field('Lectura / estudio',20,'min'),field('Peso (si lo registré)',20,'kg'))+spread(field('Energía promedio (1–5)',15),field('Ánimo promedio (1–5)',15)))+block('Principales logros',4)+block('Hábitos y bienestar: qué funcionó',4)+block('Lecciones y aspectos a mejorar',4)+block('Prioridades del siguiente mes',4));}
// ========================================
// CALENDARIO MURAL
// ========================================

function generarCalendarioMural(anio, mes) {

    const anchoHoja = 196;
    const altoHoja = 258;

    const anchoTotal = anchoHoja * 3;
    const altoTotal = altoHoja * 2;

    const totalDias = date(anio, mes + 1, 0).getUTCDate();
    const primerDia = dow(date(anio, mes, 1));
    const semanas = Math.ceil((primerDia + totalDias) / 7);

    const margen = 6;
    const inicioCalendario = 56;

    const anchoCelda = (anchoTotal - margen * 2) / 7;

    const altoCelda =
        (altoTotal - inicioCalendario - margen) / semanas;

    let contenido = '';

    // Título del calendario

    contenido += `
        <text
            x="${anchoTotal / 2}"
            y="25"
            font-size="15"
            font-weight="bold"
            text-anchor="middle">
            ${months[mes - 1].toUpperCase()} ${anio}
        </text>
    `;

    // Encabezados de los días

    days.forEach((nombre, indice) => {

        const x = margen + indice * anchoCelda;

        contenido += `
            <rect
                x="${x}"
                y="36"
                width="${anchoCelda}"
                height="20"
                fill="#eeeeee"
                stroke="#333"
                stroke-width="0.4"
            />

            <text
                x="${x + anchoCelda / 2}"
                y="49"
                font-size="6"
                font-weight="bold"
                text-anchor="middle">
                ${nombre.toUpperCase()}
            </text>
        `;
    });

    // Generar las casillas del calendario

    for (let i = 0; i < semanas * 7; i++) {

        const dia = i - primerDia + 1;

        const columna = i % 7;
        const fila = Math.floor(i / 7);

        const x = margen + columna * anchoCelda;
        const y = inicioCalendario + fila * altoCelda;

        const diaValido = dia >= 1 && dia <= totalDias;

        contenido += `
            <rect
                x="${x}"
                y="${y}"
                width="${anchoCelda}"
                height="${altoCelda}"
                fill="${diaValido ? '#ffffff' : '#eeeeee'}"
                stroke="#333"
                stroke-width="0.4"
            />
        `;

        if (diaValido) {

            contenido += `
                <text
                    x="${x + 4}"
                    y="${y + 10}"
                    font-size="7"
                    font-weight="bold">
                    ${dia}
                </text>
            `;
        }
    }

    // Dividir el calendario en seis hojas

    const hojas = [];

    for (let fila = 0; fila < 2; fila++) {

        for (let columna = 0; columna < 3; columna++) {

            const numeroHoja = fila * 3 + columna + 1;

            hojas.push(`
                <article class="page mural-hoja">

                    <div class="mural-ventana">

                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="${columna * anchoHoja}
                                     ${fila * altoHoja}
                                     ${anchoHoja}
                                     ${altoHoja}"
                            font-family="Arial"
                            fill="#222">

                            ${contenido}

                        </svg>

                    </div>

                    <div class="mural-identificador">
                        Calendario mural |
                        ${months[mes - 1]} ${anio} |
                        Hoja ${numeroHoja} de 6
                    </div>

                </article>
            `);
        }
    }

    return hojas;
}

function generate(){const y=Number($('year').value),m=Number($('month').value),routine=$('routine').value.split(/\r?\n/).filter(s=>s.trim()).map(s=>{const [h,...a]=s.split('|');return [h.trim(),a.join('|').trim()];});if(!Number.isInteger(y)||y<1900||y>2100){$('status').textContent='Introduce un año entre 1900 y 2100.';return false;}// Generar únicamente el calendario mural

if ($('mode').value === 'mural') {

    out = generarCalendarioMural(y, m);

    ym = `${cap(months[m - 1])} ${y}`;

    $('pages').innerHTML = out.join('');

    document.title = `Calendario mural ${ym}`;

    $('status').textContent =
        `${ym} · 6 páginas · 6 hojas a una sola cara.`;

    return true;
}

    // Validar el límite de hábitos seleccionados

    const cantidadHabitosActivos = habitos.filter(
        habito => habito.activo
    ).length;

    if (cantidadHabitosActivos > maximoHabitosActivos) {

        $('status').textContent =
            `Has seleccionado ${cantidadHabitosActivos} hábitos. ` +
            `El máximo permitido es ${maximoHabitosActivos}. ` +
            `Deselecciona ${cantidadHabitosActivos - maximoHabitosActivos} ` +
            `hábitos antes de generar la agenda.`;

        return false;
    }

if(routine.length>20||routine.some(([h,a])=>h.length>10||a.length>95)){ $('status').textContent='Para conservar el diseño de la agenda, usa hasta 20 horarios, con un máximo de 10 caracteres por horario y 95 caracteres por actividad.';return false;}out=[];ym=`${cap(months[m-1])} ${y}`;const n=date(y,m+1,0).getUTCDate();if($('mode').value==='sample'){daily(Number($('dia').value),y,m,routine);}else{if($('annual').checked)annual(y);monthly(y,m,n);for(let a=1;a<=n;){const b=Math.min(n,a+6-dow(date(y,m,a)));weekly(y,m,a,b);for(let d=a;d<=b;d++)daily(d,y,m,routine);a=b+1;}close(m);} $('pages').innerHTML=out.join('');document.title=`Agenda ${ym}`;const totalPaginas = out.length;
const hojasDobleCara = Math.ceil(totalPaginas / 2);
const hojasFolleto = Math.ceil(totalPaginas / 4);

$('status').textContent =
    `${ym} · ${totalPaginas} páginas · ` +
    `${hojasDobleCara} hojas a doble cara · ` +
    `${hojasFolleto} hojas en formato folleto.`;const overflow=[...document.querySelectorAll('.page')].filter(p=>{const c=p.querySelector('.content');return c.scrollHeight>c.clientHeight+2;});if(overflow.length){$('status').textContent+=` Advertencia: ${overflow.length} páginas necesitan más espacio. Acorta las actividades o los nombres de los hábitos, o reduce la cantidad de elementos seleccionados antes de imprimir.`;return false;}return true;}
$('generate').onclick=generate;$('print').onclick=()=>{if(generate())window.print();};generate();
