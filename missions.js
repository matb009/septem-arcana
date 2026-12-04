/* =====================================================================
   SEPTEM ARCANA — contenido del portal (textos, respuestas, pistas)
   =====================================================================
   Este es el único archivo que necesita tocar para cambiar textos.
   Lea README.md, sección "Cambiar textos, pistas o respuestas".

   Reglas rápidas:
   - No cambie los "id" ni el orden de las pantallas durante la aventura:
     el progreso guardado en el teléfono apunta a esos id.
   - Los textos entre comillas `así` pueden ocupar varias líneas.
   - Después de cualquier cambio, suba también sw.js con el número de
     versión aumentado (CACHE_VERSION), o los teléfonos seguirán
     mostrando la versión anterior.
   - NUNCA escriba aquí mensajes de la familia, fotos, la frase final
     ni el cifrado de los sellos: este archivo es público.
   ===================================================================== */

/* PIN del Panel del Consejo (botón ◈ al pie de la página).
   Es solo un candado de cortesía: cualquiera que lea este archivo lo ve. */
const ORGANIZER_PIN = '7391';

/* Campos de cada pantalla:
   id      identificador fijo          title   título dorado
   text    texto principal             button  texto del botón
   kind    tipo de respuesta: 'text' (palabra), 'digits' (código de cifras),
           'numbers' (7 números del herbario), 'letters' (palabra en casillas)
   length  número de casillas          answers respuestas aceptadas
   wrong   mensaje propio si la respuesta es incorrecta
   hints   pistas (se revelan de una en una)
   seal    número de sello que entrega esta pantalla (1–7)
   poem    true = texto centrado en cursiva
   end     true = pantalla final (sin botón)
   equations / organizerNote  solo para la Misión IV
*/
const SCREENS = [
  {
    id: "00.1",
    title: "La Sociedad de los Siete Secretos",
    text: `Septem arcana, una veritas.

Bienvenido, candidato.
El Consejo ha estado esperando su llegada.
Desde este momento, las calles de Frankfurt dejarán de ser lo que parecen.
Siete secretos aguardan. Una sola verdad los une.`,
    button: "Aceptar la convocatoria"
  },
  {
    id: "00.2",
    title: "Antes de comenzar",
    text: `El mapa — Será su guía entre las calles de la ciudad.
El cuaderno — En él podrá registrar sus descubrimientos.
Los siete sellos — Custodie cada sello que le sea entregado. Los necesitará al final.
Las pistas — Si encuentra dificultades, podrá solicitar ayuda al Consejo.
Su ingenio será su herramienta más valiosa.`,
    button: "Comenzar la investigación"
  },
  {
    id: "I.1",
    title: "El eco del silencio",
    text: `Donde el amor no se declara, se canta,
donde el dolor encuentra su melodía,
donde las tragedias reciben aplausos
y el telón devuelve a los muertos la vida.

Pero hubo un día en que callaron mis voces,
y durante décadas las cenizas fueron mi hogar.
No fueron mis artistas, sino mi pueblo,
quienes me enseñaron de nuevo a cantar.

Tres ideales coronan mi frente,
testigos de aquello que el fuego no pudo borrar.
Encuéntrame entre las calles de esta ciudad,
pues en mis palabras tu aventura comenzará.`,
    button: "Confirmar destino",
    kind: "text",
    answers: ["Alte Oper", "Alteoper", "Alte Oper Frankfurt"],
    hints: [
      "No todas las historias se escriben para ser leídas. Algunas necesitan una orquesta para ser contadas.",
      "Inaugurado en 1880, destruido en 1944 y devuelto a la vida en 1981. No busque al más moderno, sino al que sobrevivió al tiempo.",
      "Despliegue su mapa. Busque una plaza cuyo nombre, en alemán, combina el arte de cantar con un lugar de encuentro."
    ],
    poem: true
  },
  {
    id: "I.2",
    title: "Alte Oper",
    text: `El Consejo confirma que ha descubierto el lugar de su primera prueba.

Utilice su mapa para llegar a su destino.`,
    button: "He llegado al destino"
  },
  {
    id: "I.3",
    title: "El código de las tres virtudes",
    text: `Tres virtudes, tres guardianes,
un secreto entre los tres.
No busques al final de sus nombres,
pues todo nace donde empieza a ser.
En un reino de veintiséis habitantes,
cada uno ocupa su lugar.
Por separado guardan su valor,
pero solo unidos te dejarán avanzar.`,
    button: "Descifrar el secreto",
    kind: "digits",
    length: 2,
    answers: ["49"],
    hints: [
      "No necesita traducir las tres virtudes. A veces, para descubrir un secreto, basta con conocer el comienzo de cada palabra.",
      "Imagine que las letras hacen fila. La A ocupa el primer lugar, la B el segundo y la C el tercero. ¿Qué lugar ocupan sus tres guardianes?",
      "Ninguna de las tres virtudes puede abrir el camino por sí sola. Sume el valor de sus iniciales y obtendrá una única llave."
    ],
    poem: true
  },
  {
    id: "I.4",
    title: "Secreto revelado",
    text: "El 20 de octubre de 1880, Frankfurt inauguró su nueva ópera con una representación de Don Giovanni, de Mozart, en presencia del emperador Guillermo I. En marzo de 1944, durante la Segunda Guerra Mundial, el edificio quedó destruido por los bombardeos. Gracias al esfuerzo de los ciudadanos de Frankfurt, volvió a abrir sus puertas el 28 de agosto de 1981, esta vez como sala de conciertos y centro de congresos. A la verdad, a la belleza y a la bondad.",
    button: "Continuar"
  },
  {
    id: "I.5",
    title: "La sensibilidad",
    text: "No basta con mirar el mundo. Hay que saber apreciar aquello que lo hace extraordinario. Reciba su primer sello físico de manos de la compañía asignada. Custódielo hasta el final de su investigación.",
    button: "Recibir el sello",
    seal: 1
  },
  {
    id: "I.6",
    title: "Comunicado del Consejo",
    text: "Ha demostrado que sabe apreciar la belleza que se esconde entre las calles de esta ciudad. Pero el mundo no se descubre únicamente con los ojos ni se comprende solamente con la razón. Su próxima prueba despertará sentidos que quizá haya olvidado utilizar. Porque algunos secretos no se leen ni se escuchan. Se saborean.",
    button: "Continuar la investigación"
  },
  {
    id: "II.1",
    title: "El banquete de los secretos",
    text: `Sin cruzar fronteras, recorrerás el mundo,
sin navegar, descubrirás tierras lejanas.
Aquí se encuentran Oriente y Occidente,
entre aromas, colores y voces humanas.
No soy museo, pero conservo tradiciones,
no soy teatro, pero despierto emociones.
Bajo un mismo techo conviven culturas,
y cada rincón esconde nuevas sensaciones.
Deja que tus sentidos guíen tus pasos,
pues no todo secreto se descubre al pensar.
Busca el corazón de los sabores de esta ciudad,
donde hasta los recuerdos se pueden degustar.`,
    button: "Confirmar destino",
    kind: "text",
    answers: ["Kleinmarkthalle"],
    hints: [
      "No necesita viajar a otro país para descubrir sus sabores. Busque un lugar donde muchos comerciantes compartan un mismo techo.",
      "Al igual que el lugar de su primera prueba, su edificio anterior fue destruido durante la Segunda Guerra Mundial. Su nuevo hogar abrió en 1954.",
      "Busque en su mapa un nombre alemán que reúne tres palabras: pequeño, mercado y pabellón."
    ],
    poem: true
  },
  {
    id: "II.2",
    title: "Kleinmarkthalle",
    text: `El Consejo confirma que ha descubierto el lugar de su segunda prueba.

Utilice su mapa para llegar a su destino.`,
    button: "He llegado al destino"
  },
  {
    id: "II.3",
    title: "El sabor de un secreto",
    text: "Durante generaciones, los habitantes de esta ciudad han conservado una tradición cuyo secreto nace de la tierra. Pero antes de descubrir su historia, deberá experimentar aquello que tantos han disfrutado antes que usted. Su compañía ha recibido instrucciones especiales del Consejo. Permita que le presente una pequeña muestra de nuestra tradición. Observe su color. Descubra su aroma. Disfrute de su sabor. No intente comprenderlo todavía.",
    button: "He completado la degustación"
  },
  {
    id: "II.4",
    title: "El legado del botánico",
    text: `Acaba de experimentar una tradición que ha sobrevivido al paso de las generaciones. Su sabor nace de la unión de siete guardianes. Todos proceden de la tierra, pero cada uno posee una identidad diferente. Hace muchos años, un botánico estudió dieciséis plantas para descubrir cuáles custodiaban el secreto de esta receta. Antes de desaparecer, confió sus investigaciones a nuestra Sociedad. Sin embargo, nunca reveló directamente sus conclusiones. Usted ha probado el resultado de su investigación. Ahora deberá reconstruirla.
Abra el sobre II — DOCUMENTOS CONFIDENCIALES.`,
    button: "Continuar"
  },
  {
    id: "II.5",
    title: "El legado del botánico",
    text: `Examine los documentos que le han sido entregados y reconstruya la investigación del botánico.

Cuando haya identificado a los siete guardianes, introduzca sus números de registro en orden ascendente.`,
    button: "Descifrar el secreto",
    kind: "numbers",
    length: 7,
    answers: [1, 3, 5, 7, 9, 12, 15],
    hints: [
      "Comience identificando las familias botánicas y las relaciones entre los ejemplares.",
      "Algunos guardianes comparten el mismo destino. Si elige uno, deberá considerar también a sus aliados.",
      "Utilice la última observación del botánico para comprobar la suma de los números de registro."
    ]
  },
  {
    id: "II.6",
    title: "Frankfurter Grüne Soße",
    text: `Los siete guardianes que acaba de identificar son los ingredientes que dan vida a una de las tradiciones gastronómicas más emblemáticas de Frankfurt.
Perejil — Petersilie
Cebollino — Schnittlauch
Perifollo — Kerbel
Berro — Kresse
Pimpinela — Pimpinelle
Acedera — Sauerampfer
Borraja — Borretsch.
Cuenta la leyenda que incluso Johann Wolfgang von Goethe sentía una especial predilección por esta receta. Aunque no existe certeza de ello, la historia continúa formando parte de la tradición popular de Frankfurt.
Lo que antes era un sabor desconocido, ahora es una historia que le pertenece.`,
    button: "Continuar"
  },
  {
    id: "II.7",
    title: "La percepción",
    text: "Quien aprende a utilizar todos sus sentidos descubre un mundo que permanece oculto para los demás. Reciba su segundo sello físico de manos de la compañía asignada.",
    button: "Recibir el sello",
    seal: 2
  },
  {
    id: "II.8",
    title: "Una pausa merecida",
    text: "Ha descubierto los siete guardianes de nuestra receta y el secreto que custodiaban. El Consejo le invita a disfrutar de los sabores de esta ciudad y recuperar sus fuerzas. Los secretos restantes pueden esperar. Por ahora.",
    button: "Reanudar la investigación"
  },
  {
    id: "II.9",
    title: "Comunicado del Consejo",
    text: "Entre los sabores de esta ciudad se esconde una historia sobre un hombre extraordinario. Dicen que disfrutaba de la receta que acaba de descubrir. Pero su verdadera pasión no era la gastronomía. Era el conocimiento.",
    button: "Continuar la investigación"
  },
  {
    id: "III.1",
    title: "El precio del conocimiento",
    text: `Un sabio quiso conocer los secretos del universo,
pero ni los libros saciaron su ambición.
A cambio de un instante de dicha infinita,
puso en manos del diablo su salvación.
Mas no busques al hombre que vendió su alma,
sino a aquel que le dio voz y existencia,
cuya pluma hizo inmortal una tragedia
sobre los límites de la humana inteligencia.
Antes de conquistar el mundo con sus letras,
entre estas calles comenzó su historia.
Busca el hogar que lo vio nacer,
donde aún habita su memoria.`,
    button: "Confirmar destino",
    kind: "text",
    answers: ["Goethe-Haus", "Goethe Haus", "Goethehaus", "Casa de Goethe"],
    hints: [
      "El hombre que buscas entre estas líneas hizo un pacto con alguien llamado Mefistófeles.",
      "Fausto es el protagonista de esta historia, pero el secreto pertenece a quien la escribió.",
      "Su nombre era Johann Wolfgang. Nació en Frankfurt en 1749. Busca en tu mapa la casa que lleva su apellido."
    ],
    poem: true
  },
  {
    id: "III.2",
    title: "Goethe-Haus",
    text: `El Consejo confirma que ha descubierto el lugar de su tercera prueba.

Utilice su mapa para llegar a su destino.`,
    button: "He llegado al destino"
  },
  {
    id: "III.3",
    title: "Los testigos del tiempo",
    text: "Las personas desaparecen, pero los objetos que las acompañaron conservan su memoria. Entre estas paredes, tres testigos guardan los secretos de una mente extraordinaria. Ninguno puede hablar, pero todos tienen algo que contar. Encuéntrelos, examínelos y descubra aquello que los une. Cada uno le entregará una pieza del secreto que busca. Un verdadero investigador no se conforma con la primera respuesta.",
    button: "Comenzar la investigación"
  },
  {
    id: "III.4",
    title: "I — El dueño de las horas",
    text: `Tengo rostro, pero no ojos,
tengo manos, pero nada puedo tocar.
Mientras los hombres contemplan el cielo,
yo intento sus secretos descifrar.`,
    button: "Continuar",
    hints: [
      "No todos los instrumentos que estudian el cielo necesitan mirar a través de una lente.",
      "Busque un objeto capaz de representar el paso del tiempo y el movimiento de los astros.",
      "El primer testigo es un reloj astronómico."
    ],
    poem: true
  },
  {
    id: "III.5",
    title: "II — El origen de las palabras",
    text: `Jamás pronuncié una palabra,
y sin embargo, de mí nacieron mil voces.
Sobre mi espalda descansaron pensamientos
que atravesaron siglos y fronteras.`,
    button: "Continuar",
    hints: [
      "No busque aquello con lo que escribía, sino aquello sobre lo que escribía.",
      "Busque un mueble en el que el escritor pudiera dar vida a sus pensamientos y personajes.",
      "El segundo testigo es el escritorio de Goethe."
    ],
    poem: true
  },
  {
    id: "III.6",
    title: "III — El mundo de los pequeños actores",
    text: `Mis actores jamás respiraron,
mis personajes desconocían el dolor.
Antes de escribir su propia historia,
un niño hizo de mí su pequeño universo.`,
    button: "Continuar",
    hints: [
      "Mucho antes de convertirse en escritor, Goethe ya daba vida a personajes imaginarios.",
      "Busque un entretenimiento infantil en el que los actores son controlados por las manos de otra persona.",
      "El tercer testigo es el teatro de títeres."
    ],
    poem: true
  },
  {
    id: "III.7",
    title: "La alianza de los testigos",
    text: `Abra el sobre III — INSTRUMENTO CONFIDENCIAL
Tres testigos, tres círculos,
tres voces que deben coincidir.
El primero habita en el círculo exterior,
el segundo, entre los dos mundos,
y el tercero, en el corazón del secreto.
Haz girar sus destinos
hasta reunirlos bajo una misma señal.
Cuando los tres se encuentren,
sus números te mostrarán el camino.`,
    button: "Descifrar el secreto",
    kind: "digits",
    length: 3,
    answers: ["473"],
    hints: [
      "El orden en que ha descubierto los testigos determina el círculo que ocupa cada uno.",
      "Gire los tres círculos hasta reunir las imágenes de los testigos bajo la flecha de la Sociedad.",
      "Lea los números desde el círculo exterior hasta el interior. No debe sumarlos, sino colocarlos uno detrás del otro."
    ],
    poem: true
  },
  {
    id: "III.8",
    title: "El legado de una mente extraordinaria",
    text: "Johann Wolfgang von Goethe nació en Frankfurt en 1749. Entre las paredes de esta casa transcurrieron su infancia y gran parte de su juventud. Su interés por la literatura, la ciencia y el arte lo convirtió en una de las grandes figuras de la cultura europea. Los tres testigos que acaba de descubrir representan tres caminos hacia el conocimiento: la observación, la reflexión y la imaginación. Porque una mente extraordinaria nunca deja de hacerse preguntas.",
    button: "Continuar"
  },
  {
    id: "III.9",
    title: "La curiosidad",
    text: "Ha demostrado que posee el deseo de descubrir aquello que otros pasan por alto. El verdadero conocimiento no comienza con una respuesta, sino con una pregunta. Reciba su tercer sello físico de manos de la compañía asignada.",
    button: "Recibir el sello",
    seal: 3
  },
  {
    id: "III.10",
    title: "Un momento, candidato.",
    text: "El Consejo aún no ha terminado. No esperábamos concederle más de un sello en esta prueba. Sin embargo, ha demostrado dos cualidades que rara vez se encuentran juntas. La curiosidad de quien se atreve a preguntar y la sabiduría de quien sabe conectar las respuestas. Por decisión unánime, el Consejo ha decidido otorgarle un reconocimiento adicional.",
    button: "Conocer la decisión del Consejo"
  },
  {
    id: "III.11",
    title: "La sabiduría",
    text: "Conocer es descubrir las piezas de una verdad. Ser sabio es comprender cómo se relacionan entre sí. La sabiduría no reside en cuánto sabemos, sino en lo que somos capaces de hacer con aquello que sabemos. Reciba su cuarto sello físico de manos de la compañía asignada.",
    button: "Recibir el sello",
    seal: 4
  },
  {
    id: "III.12",
    title: "Comunicado del Consejo",
    text: "La curiosidad le ha permitido descubrir los secretos del pasado. Pero no todas las verdades se encuentran entre libros y recuerdos. Su próxima prueba exigirá que cuestione las apariencias. Porque, en ocasiones, aquello que parece proteger la libertad es precisamente lo que la encierra.",
    button: "Continuar la investigación"
  },
  {
    id: "IV.1",
    title: "El destino desconocido",
    text: `Candidato: Un antiguo expediente ha llegado a manos del Consejo. Durante más de dos siglos, su contenido ha permanecido en secreto. Debido a la naturaleza de su próxima investigación, no podemos revelarle directamente el lugar al que debe acudir. Hemos cifrado su ubicación mediante cuatro operaciones. Descifre sus valores y encontrará el punto de encuentro.
Introduzca las coordenadas obtenidas en Google Maps, separadas por una coma. Una vez identificado el destino, utilice su mapa para llegar hasta él. El pasado le espera. No haga esperar a la verdad.`,
    equations: `△ = 7² + 1
□ = 150² − 11151
○ = √64
◇ = 260² + 273

△ . □ ° N
○ . ◇ ° E`,
    button: "He llegado al destino",
    hints: [
      "Comience resolviendo las potencias y las raíces cuadradas. Después, realice las sumas y las restas.",
      "Los resultados del triángulo y del círculo tienen uno o dos dígitos. Los del cuadrado y del rombo tienen cinco.",
      "Triángulo = 50. Cuadrado = 11349. Círculo = 8. Rombo = 67873."
    ],
    organizerNote: "Coordenadas: 50.11349, 8.67873"
  },
  {
    id: "IV.2",
    title: "La verdad oculta",
    text: "Candidato: Un crimen permanece sin resolver. El Consejo ha reunido los documentos necesarios para esclarecer lo sucedido. A partir de este momento, la investigación queda en sus manos. Examine las evidencias, cuestione las apariencias y reconstruya la verdad. Recuerde: las apariencias pueden engañar, pero la verdad siempre deja huellas. Abra el sobre IV — DOCUMENTACIÓN ESTRICTAMENTE CONFIDENCIAL.",
    button: "Comenzar la investigación"
  },
  {
    id: "IV.3",
    title: "El veredicto",
    text: "Ha llegado el momento de presentar sus conclusiones ante el Consejo. ¿Quién es el asesino?",
    button: "Presentar el veredicto",
    kind: "text",
    answers: ["Derek"],
    wrong: "El Consejo no puede aceptar su veredicto. Revise las evidencias antes de formular una nueva acusación."
  },
  {
    id: "IV.3b",
    title: "La verdad ha salido a la luz",
    text: `El Consejo confirma su veredicto.

DEREK

Ha conseguido descubrir la verdad que permanecía oculta entre las evidencias.`,
    button: "Continuar"
  },
  {
    id: "IV.4",
    title: "Entre la justicia y la verdad",
    text: "El edificio que hoy conoce como Hauptwache fue construido en el siglo XVIII y sirvió como puesto de guardia y prisión. Lo que durante generaciones fue un lugar de vigilancia y reclusión se convirtió, con el paso del tiempo, en uno de los puntos de encuentro más emblemáticos de Frankfurt. Hoy, estas paredes han sido el escenario de una nueva investigación: la suya. Las ciudades cambian. Sus historias permanecen.",
    button: "Continuar"
  },
  {
    id: "IV.5",
    title: "El ingenio",
    text: "Ha demostrado que es capaz de cuestionar las apariencias, reconocer lo que otros ignoran y encontrar respuestas donde aparentemente solo existen dudas. La verdad no pertenece a quien posee todas las piezas, sino a quien sabe unirlas. Reciba su quinto sello físico de manos de la compañía asignada.",
    button: "Recibir el sello",
    seal: 5
  },
  {
    id: "IV.6",
    title: "Comunicado del Consejo",
    text: "Ha demostrado que su inteligencia es capaz de resolver misterios que otros no pudieron comprender. Ha encontrado respuestas entre palabras, números, objetos y testimonios. Pero existen preguntas para las cuales la razón no siempre encuentra una respuesta. Existen caminos que debemos recorrer sin conocer su destino, momentos en los que debemos confiar sin comprender y verdades que no necesitan ser vistas para ser creídas. Su próxima prueba no pondrá a prueba únicamente su inteligencia. Pondrá a prueba aquello que guía su corazón.",
    button: "Continuar la investigación"
  },
  {
    id: "V.1",
    title: "La luz invisible",
    text: "Hasta ahora, cada secreto le ha exigido buscar, observar, pensar y descubrir. Pero no todos los tesoros de la vida se encuentran resolviendo misterios. En esta ocasión, el Consejo no tiene ningún acertijo para usted. No hay respuestas correctas ni pruebas que superar. Solo queremos regalarle un momento de paz. SU PRÓXIMO DESTINO — Liebfrauenkirche. Utilice su mapa para llegar a su destino.",
    button: "He llegado al destino"
  },
  {
    id: "V.2",
    title: "Un momento con Dios",
    text: `Hoy celebras un año más de vida.
Antes de continuar, detente un instante.
Piensa en las veces en las que Dios te sostuvo sin que lo supieras, en las oraciones que encontraron respuesta y en aquellas cuyo significado quizás todavía estás descubriendo.
Agradece por lo vivido, por lo aprendido y por todo aquello que aún está por llegar.
Si lo deseas, enciende una vela, dedica una oración y disfruta de este momento en silencio.
No necesitas demostrar nada al Consejo.
Este momento es entre tú y Dios.`,
    button: "Estoy listo para continuar"
  },
  {
    id: "V.3",
    title: "La fe",
    text: "Hay cualidades que no necesitan ser demostradas, porque se reflejan en la manera en que vivimos, amamos y afrontamos cada día. La fe no consiste en tener todas las respuestas, sino en confiar incluso cuando todavía no las tenemos. Reciba su sexto sello físico de manos de la compañía asignada.",
    button: "Recibir el sello",
    seal: 6
  },
  {
    id: "V.4",
    title: "El secreto que permanece",
    text: "A lo largo de su vida, el amor ha tomado diferentes formas, ha tenido diferentes voces y ha llevado diferentes nombres. Quizás el mayor secreto de nuestra Sociedad nunca estuvo escondido entre las calles de Frankfurt. Quizás ha estado con usted durante todos estos años. Solo queda un sello.",
    button: "Continuar la investigación"
  },
  {
    id: "V.5",
    title: "Una pausa del Consejo",
    text: "Su compañía le indicará cuándo comenzar la última misión.",
    button: "Comenzar la última misión"
  },
  {
    id: "VI.1",
    title: "Los testigos de tu historia",
    text: "Durante esta jornada ha recorrido las calles de una ciudad llena de historias. Pero existe una historia que todavía no hemos investigado. La suya. El Consejo ha reunido los testimonios de algunas personas que han formado parte de su camino. Sus nombres han sido ocultados, pero sus palabras conservan recuerdos que solo usted podrá reconocer. Ante usted encontrará sus testimonios y sus rostros. Reúna cada historia con la persona que la vivió. Porque hay historias que ningún libro podría contar mejor que quienes las vivieron junto a usted. Abra el último sobre — ARCHIVO PERSONAL · CONFIDENCIAL.",
    button: "Comenzar la última investigación"
  },
  {
    id: "VI.2",
    title: "Las voces de una misma historia",
    text: "Cada testimonio pertenece a alguien que ha dejado una huella en su vida. Una vez reunidos los recuerdos con sus protagonistas, dé la vuelta a las fotografías. Entre ellas encontrará las letras de una palabra que une todas estas historias. Ordene las letras y descubra aquello que todos estos testimonios tienen en común.",
    button: "Descifrar el secreto",
    kind: "letters",
    length: 7,
    answers: ["FAMILIA"],
    wrong: "Las letras aún no han encontrado su lugar. Inténtelo de nuevo."
  },
  {
    id: "VI.2b",
    title: "FAMILIA",
    text: `Ha descubierto aquello que une todas estas historias.

Personas diferentes. Recuerdos diferentes. Un mismo amor.`,
    button: "Continuar"
  },
  {
    id: "VI.3",
    title: "La familia",
    text: "Ha recorrido una ciudad llena de tesoros, historias y secretos. Pero existen riquezas que ningún mapa puede señalar, que ningún libro puede describir y que ningún tesoro material puede sustituir. Hay tesoros que no se encuentran recorriendo el mundo, sino reconociendo a quienes le dan sentido. Reciba su séptimo y último sello de manos de la compañía asignada.",
    button: "Recibir el sello",
    seal: 7
  },
  {
    id: "VI.4",
    title: "Siete sellos recuperados",
    text: `El Consejo ha concluido su intervención.

Su compañía le indicará cómo continuar.

Septem arcana, una veritas.`,
    end: true
  }
];
