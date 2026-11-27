"use strict";

// variables globales para el tema
var theme;
var root;
var themeIcon;

// aca guardo todos los reproductores de video que se creen
var reproductores = [];

// funcion principal, se ejecuta cuando carga la pagina
function iniciar() {

    // tema: arranca en 1 (oscuro), si habia uno guardado en sesion lo aplica
    theme = 1;
    var selectedTheme = sessionStorage.getItem('theme');
    root = document.querySelector(':root');
    themeIcon = document.getElementById('themeIcon');
    var themeButton = document.getElementById('themeButton');
    if (themeButton) {
        themeButton.addEventListener('click', switchTheme, false);
    }
    if (theme < selectedTheme) {
        switchTheme();
    }

    // busca todos los reproductores de video en la pagina y los inicializa
    var secciones = document.getElementsByClassName('seccion-reproductor');
    for (var i = 0; i < secciones.length; i++) {
        iniciarReproductor(secciones[i]);
    }

    // busca todos los carruseles y los inicializa
    var carruseles = document.getElementsByClassName('carrusel');
    for (var j = 0; j < carruseles.length; j++) {
        iniciarCarrusel(carruseles[j]);
    }

    // inicializa el juego solo si el elemento existe en la pagina
    iniciarJuego();
}

// toma un contenedor de reproductor y le conecta todos los botones al video
function iniciarReproductor(contenedor) {
    var rep = {};
    rep.rapidoActivo = false;
    rep.medio = contenedor.querySelector('video');
    rep.btnPlayStop = contenedor.querySelector('.btn-playstop');
    rep.iconoPS= contenedor.querySelector('.icono-playstop');
    rep.btnAtras= contenedor.querySelector('.btn-atras');
    rep.btnAdelante  = contenedor.querySelector('.btn-adelante');
    rep.btnRapido = contenedor.querySelector('.btn-rapido');
    rep.btnVolMas = contenedor.querySelector('.btn-volmas');
    rep.btnVolMenos = contenedor.querySelector('.btn-volmenos');
    rep.btnMute = contenedor.querySelector('.btn-mute');
    rep.barra= contenedor.querySelector('.barra-progreso');
    rep.progreso = contenedor.querySelector('.progreso-fill');
    rep.maximo = rep.barra.clientWidth; // ancho total de la barra para calcular porcentaje

    rep.btnPlayStop.addEventListener('click', function() { alternarPlayStop(rep); }, false);
    rep.btnAtras.addEventListener('click', function() { retroceder(rep); }, false);
    rep.btnAdelante.addEventListener('click', function() { avanzar(rep); }, false);
    rep.btnRapido.addEventListener('click', function() { toggleRapido(rep); }, false);
    rep.btnVolMas.addEventListener('click', function() { subirVolumen(rep); }, false);
    rep.btnVolMenos.addEventListener('click', function() { bajarVolumen(rep); }, false);
    rep.btnMute.addEventListener('click', function() { toggleMute(rep); }, false);
    rep.barra.addEventListener('click', function(e) { mover(e, rep); }, false);

    reproductores.push(rep);
}

// si el video esta pausado lo reproduce, si esta reproduciendo lo pausa
function alternarPlayStop(rep) {
    if (rep.medio.paused || rep.medio.ended) {
        rep.medio.play();
        rep.iconoPS.innerHTML = 'pause'; // cambia el icono a pausa
        rep.bucle = setInterval(function() { estado(rep); }, 1000); // actualiza la barra cada segundo
    } else {
        rep.medio.pause();
        rep.iconoPS.innerHTML = 'play_arrow';
        window.clearInterval(rep.bucle); // para el intervalo cuando se pausa
        if (rep.rapidoActivo) {
            rep.rapidoActivo = false;
            rep.medio.playbackRate = 1;
            rep.btnRapido.classList.remove('activo');
        }
    }
}

// actualiza el ancho de la barra de progreso segun el tiempo actual del video
function estado(rep) {
    if (!rep.medio.ended) {
        var total = parseInt(rep.medio.currentTime * rep.maximo / rep.medio.duration);
        rep.progreso.style.width = total + 'px';
    } else {
        // cuando termina el video resetea todo a cero
        rep.progreso.style.width = '0px';
        rep.iconoPS.innerHTML = 'play_arrow';
        window.clearInterval(rep.bucle);
        if (rep.rapidoActivo) {
            rep.rapidoActivo = false;
            rep.medio.playbackRate = 1;
            rep.btnRapido.classList.remove('activo');
        }
    }
}

// mueve el video al punto donde el usuario hizo click en la barra
function mover(e, rep) {
    if (!rep.medio.paused && !rep.medio.ended) {
        var rect = rep.barra.getBoundingClientRect();
        var ratonX = e.clientX - rect.left; // posicion del click relativa a la barra
        if (ratonX < 0) { ratonX = 0; }
        if (ratonX > rep.maximo) { ratonX = rep.maximo; }
        var nuevoTiempo = ratonX * rep.medio.duration / rep.maximo;
        rep.medio.currentTime = nuevoTiempo;
        rep.progreso.style.width = ratonX + 'px';
    }
}

// retrocede 10 segundos, si queda negativo lo deja en 0
function retroceder(rep) {
    var nuevoTiempo = rep.medio.currentTime - 10;
    if (nuevoTiempo < 0) { nuevoTiempo = 0; }
    rep.medio.currentTime = nuevoTiempo;
    if (rep.medio.duration) {
        rep.progreso.style.width = parseInt(nuevoTiempo * rep.maximo / rep.medio.duration) + 'px';
    }
}

// avanza 10 segundos, sin pasarse del final
function avanzar(rep) {
    var nuevoTiempo = rep.medio.currentTime + 10;
    if (nuevoTiempo > rep.medio.duration) { nuevoTiempo = rep.medio.duration; }
    rep.medio.currentTime = nuevoTiempo;
    if (rep.medio.duration) {
        rep.progreso.style.width = parseInt(nuevoTiempo * rep.maximo / rep.medio.duration) + 'px';
    }
}

// activa o desactiva la velocidad 2x
function toggleRapido(rep) {
    if (!rep.rapidoActivo) {
        rep.medio.playbackRate = 2;
        rep.rapidoActivo = true;
        rep.btnRapido.classList.add('activo'); // esto hace que el boton se vea resaltado
    } else {
        rep.medio.playbackRate = 1;
        rep.rapidoActivo = false;
        rep.btnRapido.classList.remove('activo');
    }
}

// sube el volumen de a 0.2, maximo 1
function subirVolumen(rep) {
    var nuevoVol = parseFloat((rep.medio.volume + 0.2).toFixed(1));
    if (nuevoVol > 1) { nuevoVol = 1; }
    rep.medio.volume = nuevoVol;
    rep.medio.muted = false; // si estaba muteado lo desmutea al subir volumen
}

function bajarVolumen(rep) {
    var nuevoVol = parseFloat((rep.medio.volume - 0.2).toFixed(1));
    if (nuevoVol < 0) { nuevoVol = 0; }
    rep.medio.volume = nuevoVol;
}

function toggleMute(rep) {
    if (!rep.medio.muted) {
        rep.medio.muted = true;
    } else {
        rep.medio.muted = false;
    }
}

// CARRUSEL 

function iniciarCarrusel(contenedor) {
    var car = {};
    car.pista  = contenedor.querySelector('.carrusel-pista');
    car.total  = contenedor.querySelectorAll('.carrusel-pista img').length; // cuantas fotos hay
    car.actual = 0; // indice de la foto visible

    var btnPrev = contenedor.querySelector('.carrusel-prev');
    var btnNext = contenedor.querySelector('.carrusel-next');

    btnPrev.addEventListener('click', function() { moverCarrusel(car, -1); }, false);
    btnNext.addEventListener('click', function() { moverCarrusel(car, 1); }, false);
}

// desplaza la pista horizontalmente segun el indice actual
function moverCarrusel(car, direccion) {
    car.actual += direccion;
    if (car.actual < 0){ car.actual = car.total - 1; } // si llega al principio vuelve al final
    if (car.actual >= car.total) { car.actual = 0; }// si llega al final vuelve al principio
    car.pista.style.transform = 'translateX(-' + (car.actual * 100) + '%)';
}

// CAMBIO DE TEMA

// cambia entre tema claro y oscuro reemplazando las variables de color
function switchTheme() {
    var nextTheme;
    if (theme == 1) {
        nextTheme = 2;
    } else {
        nextTheme = 1;
    }
    var rs = getComputedStyle(root);
    root.style.setProperty('--ColorFondo',rs.getPropertyValue('--ColorFondo'+ nextTheme));
    root.style.setProperty('--ColorBorde',rs.getPropertyValue('--ColorBorde'+ nextTheme));
    root.style.setProperty('--ColorMenu', rs.getPropertyValue('--ColorMenu' + nextTheme));
    root.style.setProperty('--ColorMenuFuerte', rs.getPropertyValue('--ColorMenuFuerte' + nextTheme));
    root.style.setProperty('--ColorTarjeta',rs.getPropertyValue('--ColorTarjeta' + nextTheme));
    root.style.setProperty('--ColorContenido', rs.getPropertyValue('--ColorContenido' + nextTheme));
    root.style.setProperty('--ColorTexto',rs.getPropertyValue('--ColorTexto' + nextTheme));
    root.style.setProperty('--ColorTextoClaro',rs.getPropertyValue('--ColorTextoClaro'+ nextTheme));
    root.style.setProperty('--ColorPagina', rs.getPropertyValue('--ColorPagina' + nextTheme));
    root.style.setProperty('--ColorGris',rs.getPropertyValue('--ColorGris'+ nextTheme));
    root.style.setProperty('--ColorFilaWard',rs.getPropertyValue('--ColorFilaWard'+ nextTheme));
    root.style.setProperty('--ColorTitulo', rs.getPropertyValue('--ColorTitulo'+ nextTheme));
    if (theme == 1) {
        themeIcon.innerHTML = 'light_mode'; // si era oscuro muestra el icono de sol
    } else {
        themeIcon.innerHTML = 'dark_mode';
    }
    theme = nextTheme;
    sessionStorage.setItem('theme', theme); // guarda el tema para que no se pierda al cambiar de pagina
}

// JUEGO DE TRIVIA

// cada pregunta tiene: id, texto, respuesta correcta, tipo (texto o foto) y 3 opciones
// las de tipo foto tienen objeto con valor + ruta de imagen, las de texto son strings
var juegoPreguntas = [
    { id: 'q1', texto: '¿En qué año Ward disputó su primera competencia federada?',
      respuesta: '1985', tipo: 'texto', opciones: ['1979', '1985', '1994'] },
    { id: 'q2', texto: '¿Cuántos títulos oficiales tiene Ward en total?',
      respuesta: '14', tipo: 'texto', opciones: ['10', '14', '18'] },
    { id: 'q3', texto: '¿En qué posición está Ward en la tabla actual?',
      respuesta: '2°', tipo: 'texto', opciones: ['1°', '2°', '3°'] },
    { id: 'q4', texto: '¿Cuántas Ligas FEMEBAL ganó Ward?',
      respuesta: '8', tipo: 'texto', opciones: ['5', '8', '11'] },
    { id: 'q5', texto: '¿Cuál de estas personas es el entrenador del equipo?',
      respuesta: 'Alejo Smalc', tipo: 'foto',
      opciones: [
          { valor: 'Alejo Smalc', foto: 'fotos/jugadores/alejosmalc-dt.png', claseExtra: '' },
          { valor: 'Mariano Winograd', foto: 'fotos/jugadores/marianowino-asistente.png', claseExtra: '' },
          { valor: 'Julio Cantore', foto: 'fotos/jugadores/cantore-asist.png', claseExtra: '' }
      ]
    },
    { id: 'q6', texto: '¿Qué club lidera actualmente la tabla de posiciones?',
      respuesta: 'Ntra. Sra. de Luján', tipo: 'foto',
      opciones: [
          // claseExtra hace que la imagen salga cuadrada en vez de circular (para escudos)
          { valor: 'Ntra. Sra. de Luján', foto: 'fotos/escudos-equipos/lujan.png', claseExtra: 'juego-chip-foto--escudo' },
          { valor: 'Ferro Carril Oeste', foto: 'fotos/escudos-equipos/ferro.png', claseExtra: 'juego-chip-foto--escudo' },
          { valor: 'S.E.D.A.L.O.', foto: 'fotos/escudos-equipos/sedalo.png', claseExtra: 'juego-chip-foto--escudo' }
      ]
    },
    { id: 'q7', texto: '¿Cuántos Súper 4 ganó Ward?',
      respuesta: '4', tipo: 'texto', opciones: ['2', '4', '6'] },
    { id: 'q8', texto: '¿En qué año Ward ganó su primer Torneo Nacional de Clubes?',
      respuesta: '2013', tipo: 'texto', opciones: ['2006', '2013', '2019'] },
    { id: 'q9', texto: '¿Qué proyecto de infraestructura esta en proceso en el club ?',
      respuesta: 'SUM', tipo: 'texto', opciones: ['SUM', 'Vestuarios', 'Gimnasio'] },
    { id: 'q10', texto: '¿En que posición juega el jugador Lucas Berazategui?',
      respuesta: 'Extremo Der.', tipo: 'texto', opciones: ['Extremo Der.', 'Central', 'Arquero'] }
];

// referencia al chip que se esta arrastrando en este momento
var juegoChipArrastrado = null;

// limpia el tablero y arma todas las tarjetas de nuevo, tambien se usa al reiniciar
function iniciarJuego() {
    var grid = document.getElementById('juego-grid');
    if (!grid) { return; } // si no existe el grid no estamos en la pagina del juego

    grid.innerHTML = '';
    for (var i = 0; i < juegoPreguntas.length; i++) {
        grid.appendChild(crearTarjetaPregunta(juegoPreguntas[i], i + 1));
    }

    document.getElementById('juego-btn-verificar').addEventListener('click', juegoVerificar, false);
    document.getElementById('juego-btn-reiniciar').addEventListener('click', function() {
        document.getElementById('juego-resultado').classList.add('oculto');
        iniciarJuego();
    }, false);
    document.getElementById('juego-resultado').classList.add('oculto');
}

// arma el HTML de una tarjeta: texto de la pregunta, zona de drop y fila de opciones
function crearTarjetaPregunta(p, num) {
    var card = document.createElement('div');
    card.className = 'juego-pregunta';

    var txt = document.createElement('p');
    txt.className = 'juego-pregunta-texto';
    txt.textContent = num + '. ' + p.texto;

    // zona donde se suelta el chip. si la pregunta es de foto se agranda con la clase zona-foto
    var zona = document.createElement('div');
    zona.className = 'juego-zona-drop' + (p.tipo === 'foto' ? ' zona-foto' : '');
    zona.dataset.pregunta = p.id;
    zona.appendChild(crearPlaceholder(p.tipo));

    zona.addEventListener('dragover', function(e) {
        // solo dejo pasar el drop si el chip es de esta pregunta
        if (juegoChipArrastrado && juegoChipArrastrado.dataset.pregunta === this.dataset.pregunta) {
            e.preventDefault();
            this.classList.add('sobre'); // resalta la zona para indicar que puede soltarse ahi
        }
    }, false);
    zona.addEventListener('dragleave', function() { this.classList.remove('sobre'); }, false);
    zona.addEventListener('drop', function(e) {
        e.preventDefault();
        this.classList.remove('sobre');
        if (juegoChipArrastrado && juegoChipArrastrado.dataset.pregunta === this.dataset.pregunta) {
            colocarEnZona(this, juegoChipArrastrado);
        }
    }, false);

    var opciones = p.opciones;
    var divOpciones = document.createElement('div');
    divOpciones.className = 'juego-opciones';
    divOpciones.dataset.pregunta = p.id;
    for (var j = 0; j < opciones.length; j++) {
        divOpciones.appendChild(p.tipo === 'foto'
            ? crearChipFoto(opciones[j], p.id)
            : crearChipTexto(opciones[j], p.id));
    }

    // el area de opciones tambien acepta drops para poder devolver un chip desde la zona
    divOpciones.addEventListener('dragover', function(e) {
        if (juegoChipArrastrado && juegoChipArrastrado.dataset.pregunta === this.dataset.pregunta) {
            e.preventDefault();
        }
    }, false);
    divOpciones.addEventListener('drop', function(e) {
        e.preventDefault();
        if (!juegoChipArrastrado) { return; }
        if (juegoChipArrastrado.dataset.pregunta !== this.dataset.pregunta) { return; }
        // solo tiene efecto si el chip viene de la zona, no de las opciones
        if (juegoChipArrastrado.parentNode.classList.contains('juego-zona-drop')) {
            var zona = juegoChipArrastrado.parentNode;
            this.appendChild(juegoChipArrastrado);
            zona.appendChild(crearPlaceholder(zona.classList.contains('zona-foto') ? 'foto' : 'texto'));
            zona.classList.remove('correcto', 'incorrecto');
        }
    }, false);

    card.appendChild(txt);
    card.appendChild(zona);
    card.appendChild(divOpciones);
    return card;
}

// crea un chip de texto simple (numero o palabra corta)
function crearChipTexto(valor, preguntaId) {
    var chip = document.createElement('div');
    chip.className = 'juego-chip';
    chip.textContent = valor;
    chip.draggable = true;
    chip.dataset.valor    = valor;
    chip.dataset.pregunta = preguntaId; // guardo a que pregunta pertenece para validar el drop
    chip.addEventListener('dragstart', function() {
        juegoChipArrastrado = this;
        this.classList.add('arrastrado'); // lo hace semitransparente mientras se arrastra
    }, false);
    chip.addEventListener('dragend', function() {
        this.classList.remove('arrastrado');
        juegoChipArrastrado = null;
    }, false);
    return chip;
}

// igual que el de texto pero con imagen arriba y nombre abajo
// si tiene claseExtra le agrega esa clase (se usa para mostrar escudos en vez de fotos circulares)
function crearChipFoto(opcion, preguntaId) {
    var chip = document.createElement('div');
    chip.className = 'juego-chip juego-chip-foto' + (opcion.claseExtra ? ' ' + opcion.claseExtra : '');
    chip.draggable = true;
    chip.dataset.valor    = opcion.valor;
    chip.dataset.pregunta = preguntaId;

    var img = document.createElement('img');
    img.src = opcion.foto;
    img.alt = opcion.valor;

    var span = document.createElement('span');
    span.textContent = opcion.valor;

    chip.appendChild(img);
    chip.appendChild(span);
    chip.addEventListener('dragstart', function() {
        juegoChipArrastrado = this;
        this.classList.add('arrastrado');
    }, false);
    chip.addEventListener('dragend', function() {
        this.classList.remove('arrastrado');
        juegoChipArrastrado = null;
    }, false);
    return chip;
}

// devuelve el span con el texto "Arrastrá aquí" que aparece cuando la zona esta vacia
function crearPlaceholder(tipo) {
    var ph = document.createElement('span');
    ph.className = 'juego-zona-placeholder';
    ph.textContent = tipo === 'foto' ? 'Arrastrá la foto aquí' : 'Arrastrá aquí';
    return ph;
}

// pone el chip en la zona; si ya habia uno lo manda de vuelta a las opciones
function colocarEnZona(zona, chip) {
    var chipExistente = zona.querySelector('.juego-chip');
    if (chipExistente) {
        var divOpciones = document.querySelector('.juego-opciones[data-pregunta="' + chipExistente.dataset.pregunta + '"]');
        if (divOpciones) { divOpciones.appendChild(chipExistente); }
    }
    var ph = zona.querySelector('.juego-zona-placeholder');
    if (ph) { zona.removeChild(ph); } // saco el "Arrastrá aquí" antes de poner el chip
    zona.appendChild(chip);
    zona.classList.remove('correcto', 'incorrecto'); // borro marcas de verificacion anteriores
}

// recorre todas las preguntas, compara lo que hay en cada zona con la respuesta correcta
// pinta de verde o rojo y muestra el puntaje abajo
function juegoVerificar() {
    var correctas = 0;
    for (var i = 0; i < juegoPreguntas.length; i++) {
        var p    = juegoPreguntas[i];
        var zona = document.querySelector('.juego-zona-drop[data-pregunta="' + p.id + '"]');
        zona.classList.remove('correcto', 'incorrecto');
        var chip = zona.querySelector('.juego-chip');
        if (chip && chip.dataset.valor === p.respuesta) {
            zona.classList.add('correcto'); // verde
            correctas++;
        } else {
            zona.classList.add('incorrecto'); // rojo
        }
    }
    var total = juegoPreguntas.length;
    var mensaje;
    if (correctas === total) {
        mensaje = '¡Perfecto! Sos un verdadero hincha del Ward.';
    } else if (correctas >= 6) {
        mensaje = '¡Muy bien! Sos casi un experto en Ward.';
    } else if (correctas >= 4) {
        mensaje = '¡Ya vas por buen camino!';
    } else {
        mensaje = 'Repasá el sitio e intentá de nuevo.';
    }

    var resultado = document.getElementById('juego-resultado');
    resultado.innerHTML =
        '<div class="juego-puntaje">' + correctas + ' / ' + total + '</div>' +
        '<p class="juego-msg">' + mensaje + '</p>';
    resultado.classList.remove('oculto');
}

// esto hace que todo se inicialice cuando termina de cargar la pagina
window.addEventListener('load', iniciar, false);
