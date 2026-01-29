let preguntas = [];
let preguntaActual = 0;
let puntaje = 0;
let respondida = false;

fetch("preguntas.json")
    .then(r => r.json())
    .then(data => {
        preguntas = data;
        mostrarPregunta();
    });

function mostrarPregunta() {
    respondida = false;

    const p = preguntas[preguntaActual];

    document.getElementById("numeroPregunta").innerText =
        `Pregunta ${preguntaActual + 1} de ${preguntas.length}`;

    document.getElementById("textoPregunta").innerText = p.pregunta;

    // Imagen
    const img = document.getElementById("imagenPregunta");
    if (p.imagen) {
        img.src = p.imagen;
        img.style.display = "block";
    } else {
        img.style.display = "none";
    }

    const opcionesDiv = document.getElementById("opciones");
    const tablaDiv = document.getElementById("tablaSiNo");

    opcionesDiv.innerHTML = "";
    tablaDiv.innerHTML = "";
    opcionesDiv.style.display = "block";
    tablaDiv.style.display = "none";

    const correcta = p.respuestaCorrecta;

    // 👉 TABLA SÍ / NO
    if (typeof correcta === "object" && !Array.isArray(correcta)) {
        tablaDiv.style.display = "block";
        opcionesDiv.style.display = "none";

        let html = `
            <table>
                <tr>
                    <th>Enunciado</th>
                    <th>Sí</th>
                    <th>No</th>
                </tr>
        `;

        for (let key in p.opciones) {
            html += `
                <tr>
                    <td>${p.opciones[key]}</td>
                    <td><input type="radio" name="${key}" value="Sí"></td>
                    <td><input type="radio" name="${key}" value="No"></td>
                </tr>
            `;
        }

        html += `</table>`;
        tablaDiv.innerHTML = html;
        document.getElementById("resultado").innerText = "";
        return;
    }

    // 👉 RADIO / CHECKBOX
    const esMultiple = Array.isArray(correcta);
    const tipoInput = esMultiple ? "checkbox" : "radio";

    for (let key in p.opciones) {
        opcionesDiv.innerHTML += `
            <label>
                <input type="${tipoInput}" name="respuesta" value="${key}">
                ${key}. ${p.opciones[key]}
            </label>
        `;
    }

    document.getElementById("resultado").innerText = "";
}

function verificarRespuesta() {
    if (respondida) return;

    const p = preguntas[preguntaActual];
    const correcta = p.respuestaCorrecta;

    // 👉 VALIDAR TABLA SÍ / NO
    if (typeof correcta === "object" && !Array.isArray(correcta)) {
        let esCorrecta = true;

        for (let key in correcta) {
            const seleccion = document.querySelector(`input[name="${key}"]:checked`);
            if (!seleccion || seleccion.value !== correcta[key]) {
                esCorrecta = false;
                break;
            }
        }

        respondida = true;

        if (esCorrecta) {
            puntaje++;
            document.getElementById("resultado").innerText =
                `✅ Correcto\n\n${p.explicacion}`;
        } else {
            document.getElementById("resultado").innerText =
                `❌ Incorrecto\n\n${p.explicacion}`;
        }
        return;
    }

    // 👉 RADIO / CHECKBOX
    const opciones = document.getElementsByName("respuesta");
    let respuestasUsuario = [];

    for (let opcion of opciones) {
        if (opcion.checked) {
            respuestasUsuario.push(opcion.value);
        }
    }

    if (respuestasUsuario.length === 0) {
        document.getElementById("resultado").innerText =
            "⚠️ Selecciona al menos una respuesta.";
        return;
    }

    let esCorrecta = false;

    if (Array.isArray(correcta)) {
        esCorrecta =
            correcta.length === respuestasUsuario.length &&
            correcta.every(r => respuestasUsuario.includes(r));
    } else {
        esCorrecta = respuestasUsuario[0] === correcta;
    }

    respondida = true;

    if (esCorrecta) {
        puntaje++;
        document.getElementById("resultado").innerText =
            `✅ Correcto\n\n${p.explicacion}`;
    } else {
        document.getElementById("resultado").innerText =
            `❌ Incorrecto\n\n${p.explicacion}`;
    }
}

function siguientePregunta() {

    if (preguntaActual < preguntas.length - 1) {
        preguntaActual++;
        mostrarPregunta();
    } else {
        mostrarResultadoFinal();
    }
}


function mostrarResultadoFinal() {
    document.getElementById("numeroPregunta").innerText = "Examen finalizado";
    document.getElementById("textoPregunta").innerText =
        `Tu calificación final es: ${puntaje} de ${preguntas.length}`;

    document.getElementById("opciones").innerHTML = "";
    document.getElementById("tablaSiNo").style.display = "none";
    document.getElementById("imagenPregunta").style.display = "none";

    const porcentaje = Math.round((puntaje / preguntas.length) * 100);

    document.getElementById("resultado").innerText =
        `Resultado: ${porcentaje}%\n` +
        (porcentaje >= 70 ? "🎉 APROBADO" : "❌ NO APROBADO");

    document.getElementById("btnReiniciar").style.display = "inline-block";
}

function reiniciarExamen() {
    preguntaActual = 0;
    puntaje = 0;
    respondida = false;

    document.getElementById("btnReiniciar").style.display = "none";
    document.getElementById("resultado").innerText = "";

    mostrarPregunta();
}
