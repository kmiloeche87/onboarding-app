/**
 * ============================================================================
 * CONFIGURACIÓN DEL CUESTIONARIO (ÁREA EDITABLE PARA EL USUARIO)
 * ============================================================================
 * Aquí puedes cambiar los textos de bienvenida, las preguntas y el mensaje final.
 */

const CONFIGURACION = {
    // 1. PANTALLA DE BIENVENIDA
    bienvenida: {
        titulo: "Descubre tu Identidad de Marca",
        descripcion: "Para crear una página web que realmente resuene con tu audiencia, necesitamos entender la esencia de tu negocio. Este cuestionario interactivo nos tomará solo unos minutos.",
        botonIniciar: "Comenzar Exploración"
    },

    // 2. LAS PREGUNTAS
    // Puedes añadir, quitar o modificar preguntas aquí.
    // 'tipo' puede ser: 'seleccion_unica', 'seleccion_multiple', o 'texto'
    preguntas: [
        {
            id: "q1",
            tipo: "seleccion_unica",
            titulo: "¿Cuál es el tono principal de tu marca?",
            opciones: [
                "Elegante y Lujoso",
                "Cercano y Amigable",
                "Corporativo y Profesional",
                "Innovador y Disruptivo"
            ]
        },
        {
            id: "q2",
            tipo: "seleccion_multiple",
            titulo: "¿Qué valores te gustaría que transmita tu nueva web? (Elige varios)",
            opciones: [
                "Confianza",
                "Velocidad",
                "Exclusividad",
                "Creatividad",
                "Sostenibilidad"
            ]
        },
        {
            id: "q3",
            tipo: "texto",
            titulo: "Si tu marca fuera una persona famosa, ¿quién sería y por qué?",
            placeholder: "Ej: Sería como Elon Musk porque siempre buscamos la innovación..."
        },
        {
            id: "q4",
            tipo: "texto",
            titulo: "Email de contacto (Para enviarte la propuesta)",
            placeholder: "tu@email.com"
        }
    ],

    // 3. PANTALLA FINAL
    final: {
        titulo: "¡Análisis Completado!",
        descripcion: "Gracias por compartir esta información. Con estos datos, estamos listos para conceptualizar una página web increíble para ti.",
        botonEnviar: "Enviar Respuestas",
        // ====================================================================
        // IMPORTANTE: ¿CÓMO RECIBIR LAS RESPUESTAS?
        // Opción A (Recomendada): Usar Formspree (Correos)
        // Crea una cuenta gratis en formspree.io, crea un formulario y pega el enlace aquí:
        endpointFormulario: "", // Ej: "https://formspree.io/f/tusletras"
        
        // Opción B: WhatsApp
        // Pon tu número de teléfono con código de país (Ej: 573001234567 para Colombia).
        // Si pones un número aquí y dejas endpointFormulario vacío, se enviará por WhatsApp.
        numeroWhatsApp: ""
        // ====================================================================
    }
};

/**
 * ============================================================================
 * LÓGICA DE LA APLICACIÓN (NO ES NECESARIO MODIFICAR ESTO)
 * ============================================================================
 */

let pasoActual = -1; // -1 es bienvenida, 0 a N son preguntas, N+1 es final
let respuestas = {};

// Elementos del DOM
const contenedor = document.getElementById('questionnaireContainer');
const progressBar = document.getElementById('progressBar');
const progressContainer = document.getElementById('progressContainer');

function initApp() {
    renderBienvenida();
}

function renderBienvenida() {
    progressContainer.classList.remove('visible');
    const html = `
        <div class="step-content active" style="text-align: center;">
            <h1>${CONFIGURACION.bienvenida.titulo}</h1>
            <p>${CONFIGURACION.bienvenida.descripcion}</p>
            <button class="btn-primary" onclick="siguientePaso()">${CONFIGURACION.bienvenida.botonIniciar} →</button>
        </div>
    `;
    contenedor.innerHTML = html;
}

function renderPregunta(index) {
    progressContainer.classList.add('visible');
    
    // Actualizar barra de progreso
    const progreso = ((index) / CONFIGURACION.preguntas.length) * 100;
    progressBar.style.width = `${progreso}%`;

    const pregunta = CONFIGURACION.preguntas[index];
    let controlesHtml = '';

    if (pregunta.tipo === 'seleccion_unica' || pregunta.tipo === 'seleccion_multiple') {
        const esMultiple = pregunta.tipo === 'seleccion_multiple';
        controlesHtml = '<div class="options-grid">';
        pregunta.opciones.forEach(opcion => {
            controlesHtml += `
                <button class="option-btn" 
                        onclick="seleccionarOpcion(this, '${pregunta.id}', ${esMultiple})"
                        data-value="${opcion}">${opcion}</button>
            `;
        });
        controlesHtml += '</div>';
    } else if (pregunta.tipo === 'texto') {
        controlesHtml = `
            <textarea class="text-input" 
                      id="input_${pregunta.id}" 
                      placeholder="${pregunta.placeholder || ''}"
                      oninput="guardarTexto('${pregunta.id}', this.value)"></textarea>
        `;
    }

    const html = `
        <div class="step-content active" id="step_${index}">
            <h2>${pregunta.titulo}</h2>
            ${controlesHtml}
            <div style="text-align: right;">
                <button class="btn-primary" id="btnNext" onclick="siguientePaso()" ${pregunta.tipo !== 'texto' ? 'disabled' : ''}>Continuar →</button>
            </div>
        </div>
    `;
    
    // Transición suave
    contenedor.innerHTML = '';
    setTimeout(() => {
        contenedor.innerHTML = html;
        // Restaurar valor previo si existe (para tipo texto)
        if (pregunta.tipo === 'texto' && respuestas[pregunta.id]) {
            const inputEl = document.getElementById(`input_${pregunta.id}`);
            inputEl.value = respuestas[pregunta.id];
            // Re-evaluar si el botón debe estar habilitado
            guardarTexto(pregunta.id, respuestas[pregunta.id]);
        }
    }, 50);
}

function renderFinal() {
    progressBar.style.width = '100%';
    
    let resumenHtml = '<div class="result-summary">';
    CONFIGURACION.preguntas.forEach(p => {
        const resp = respuestas[p.id] || 'Sin responder';
        const displayResp = Array.isArray(resp) ? resp.join(', ') : resp;
        resumenHtml += `
            <div class="result-item">
                <div class="result-q">${p.titulo}</div>
                <div class="result-a">${displayResp}</div>
            </div>
        `;
    });
    resumenHtml += '</div>';

    const html = `
        <div class="step-content active" style="text-align: center;">
            <h2>${CONFIGURACION.final.titulo}</h2>
            <p>${CONFIGURACION.final.descripcion}</p>
            ${resumenHtml}
            <button class="btn-primary" onclick="enviarRespuestas()">${CONFIGURACION.final.botonEnviar}</button>
        </div>
    `;
    contenedor.innerHTML = html;
}

// Acciones del usuario
function seleccionarOpcion(btnElement, preguntaId, esMultiple) {
    const valor = btnElement.getAttribute('data-value');
    
    if (!esMultiple) {
        // Quitar seleccion a otros
        const hermanos = btnElement.parentElement.querySelectorAll('.option-btn');
        hermanos.forEach(b => b.classList.remove('selected'));
        respuestas[preguntaId] = valor;
        btnElement.classList.add('selected');
        document.getElementById('btnNext').disabled = false;
        
        // Auto-avanzar después de un momento en selección única
        setTimeout(siguientePaso, 600);
    } else {
        btnElement.classList.toggle('selected');
        if (!respuestas[preguntaId]) respuestas[preguntaId] = [];
        
        if (btnElement.classList.contains('selected')) {
            respuestas[preguntaId].push(valor);
        } else {
            respuestas[preguntaId] = respuestas[preguntaId].filter(v => v !== valor);
        }
        
        // Habilitar siguiente si hay al menos uno
        document.getElementById('btnNext').disabled = respuestas[preguntaId].length === 0;
    }
}

function guardarTexto(preguntaId, valor) {
    respuestas[preguntaId] = valor;
    // Habilitar siguiente si hay texto
    document.getElementById('btnNext').disabled = valor.trim() === '';
}

function siguientePaso() {
    pasoActual++;
    if (pasoActual < CONFIGURACION.preguntas.length) {
        renderPregunta(pasoActual);
    } else {
        renderFinal();
    }
}

function enviarRespuestas() {
    const btn = document.querySelector('.btn-primary');
    btn.innerHTML = "Procesando... ⏳";
    btn.disabled = true;

    // Preparar datos para enviar
    const datosEnvio = {};
    let textoResumen = "Hola, aquí están mis respuestas del cuestionario:\n\n";
    
    CONFIGURACION.preguntas.forEach(p => {
        const resp = respuestas[p.id];
        const respuestaLimpia = Array.isArray(resp) ? resp.join(', ') : (resp || 'No respondió');
        datosEnvio[p.titulo] = respuestaLimpia;
        textoResumen += `*${p.titulo}*\n${respuestaLimpia}\n\n`;
    });

    if (CONFIGURACION.final.endpointFormulario && CONFIGURACION.final.endpointFormulario.trim() !== '') {
        // Enviar a Formspree
        fetch(CONFIGURACION.final.endpointFormulario, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(datosEnvio)
        })
        .then(response => {
            if (response.ok) {
                mostrarExito("¡Enviado con Éxito!", "Hemos recibido la información y nos pondremos en contacto pronto.");
            } else {
                throw new Error('Error al enviar');
            }
        })
        .catch(error => {
            btn.innerHTML = "Error. Intenta de nuevo.";
            btn.disabled = false;
        });
    } else if (CONFIGURACION.final.numeroWhatsApp && CONFIGURACION.final.numeroWhatsApp.trim() !== '') {
        // Enviar por WhatsApp
        const urlObj = new URL('https://wa.me/' + CONFIGURACION.final.numeroWhatsApp);
        urlObj.searchParams.append('text', textoResumen);
        window.open(urlObj.toString(), '_blank');
        mostrarExito("¡Redirigiendo a WhatsApp!", "Se ha abierto WhatsApp para que envíes tus respuestas.");
    } else {
        // Modo Simulación (Si el usuario no configuró nada)
        setTimeout(() => {
            console.log("Respuestas recopiladas:", datosEnvio);
            mostrarExito(
                "¡Simulación Exitosa!", 
                "Las respuestas están listas en la consola. Para que te lleguen realmente, configura tu enlace de Formspree o tu número de WhatsApp en el archivo script.js."
            );
        }, 1500);
    }
}

function mostrarExito(titulo, mensaje) {
    contenedor.innerHTML = `
        <div class="step-content active" style="text-align: center;">
            <h2 style="color: var(--accent);">${titulo}</h2>
            <p>${mensaje}</p>
            <button class="btn-primary" onclick="location.reload()" style="margin-top: 2rem;">Hacer de nuevo</button>
        </div>
    `;
}

// Iniciar
initApp();
