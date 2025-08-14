import { processRSSFeed, insertArticlesFromRSS } from './rssProcessor';

const rssContent = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
<channel>
<title><![CDATA[28wh]]></title>
<link>https://rss.app</link>
<image>
<url>https://rss.app/static/img/icons/rss-app.png</url>
<title>28wh</title>
<link>https://rss.app</link>
</image>
<description>https://rss.app</description>
<lastBuildDate>Thu, 14 Aug 2025 20:43:54 GMT</lastBuildDate>

<item>
<title><![CDATA[CONSULTORSALUD inaugura su primer webinar para México con un análisis profundo sobre la atención domiciliaria en salud]]></title>
<description>![](https://consultorsalud.com.mx/wp-content/uploads/2025/08/CONSULTORSALUD-inaugura-su-primer-webinar-para-Me%CC%81xico-con-un-ana%CC%81lisis-profundo-sobre-la-atencio%CC%81n-domiciliaria-en-salud.jpg)

Este primer webinar para México contó con la participación de Juan Federico Sierra Carvajal, médico y cirujano con 20 años de ejercicio profesional, de los cuales 10 corresponden a experiencia asistencial en hospitales, clínicas y traslado asistencial de pacientes críticos, y otros 10 a liderazgo administrativo de proyectos privados en el sector salud.</description>
<link>https://consultorsalud.com.mx/consultorsalud-primer-webinar-mexico/</link>
<guid>bda0cbe3d472c2e6351f1e12ca64830c</guid>
<pubDate>Thu, 14 Aug 2025 18:06:23 GMT</pubDate>
</item>

<item>
<title><![CDATA[Inyección contra el VIH: Cabotegravir muestra una eficacia del 89% en la prevención en mujeres]]></title>
<description>Nuevo tratamiento preventivo muestra alta eficacia en la prevención del VIH específicamente en mujeres, representando un avance significativo en la salud femenina.</description>
<link>https://twitter.com/eldebate</link>
<guid>35b98e388319d76e2b55ab27d1f940b2</guid>
<pubDate>Thu, 14 Aug 2025 17:29:39 GMT</pubDate>
</item>

<item>
<title><![CDATA[Inversión de 12 mil mdp impulsa manufactura farmacéutica en México]]></title>
<description>![](https://www.vanguardia-industrial.net/wp-content/uploads/2025/08/Foto1-nota1-08-08-2025.jpg)

Boehringer Ingelheim, AstraZeneca, Bayer y Carnot anuncian expansiones industriales que convertirán al país en un centro clave de producción y exportación de medicamentos y biotecnología.</description>
<link>https://www.vanguardia-industrial.net/inversion-de-12-mil-mdp-impulsa-manufactura-farmaceutica-en-mexico/</link>
<guid>e006415550d1b94a9848fa7883c02b65</guid>
<pubDate>Thu, 14 Aug 2025 09:36:00 GMT</pubDate>
</item>

<item>
<title><![CDATA["Pereira es Mujer" se vistió de Fiestas de la Cosecha, con un gran evento de empoderamiento]]></title>
<description>![](https://www.pereira.gov.co/info/pereira_se/media/pubInt/thumbs/thMetapubInt_600X600_10204.jpg)

Un espacio creado para exaltar las voces femeninas, promover la equidad de género y fortalecer redes de empoderamiento en los diferentes ámbitos.</description>
<link>https://www.pereira.gov.co/publicaciones/10204/pereira-es-mujer-se-vistio-de-fiestas-de-la-cosecha-con-un-gran-evento-de-empoderamiento/</link>
<guid>7ab0ee1941f40285e3b76ce8ea2a82b7</guid>
<pubDate>Thu, 14 Aug 2025 05:00:00 GMT</pubDate>
</item>

<item>
<title><![CDATA[Atendió más de 5 mil personas el Centro de Justicia para las Mujeres]]></title>
<description>![](https://peninsulardigital.com/wp-content/uploads/2025/08/130525_justicia_mujer.webp)

El Centro de Justicia para las Mujeres, ha atendido en estos primeros siete meses del año, a más de 5 mil personas, brindando servicios especializados y apoyo integral.</description>
<link>https://peninsulardigital.com/2025/08/13/atendio-mas-de-5-mil-personas-centro-de-justicia-para-las-mujeres/</link>
<guid>8b7171c72516917795b5c10e0d28b05e</guid>
<pubDate>Thu, 14 Aug 2025 00:25:06 GMT</pubDate>
</item>

<item>
<title><![CDATA[Mujer que habría sido quemada durante encuentro sexual en Manizales está en grave estado de salud]]></title>
<description>Caso grave en Manizales donde una mujer sufrió quemaduras en el 45% del cuerpo durante un encuentro sexual, permanece en estado crítico. Autoridades investigan las circunstancias.</description>
<link>https://www.eltiempo.com/colombia/otras-ciudades/mujer-que-habria-sido-quemada-durante-encuentro-sexual-en-manizales-esta-en-grave-estado-de-salud-sufrio-quemaduras-en-el-45-por-ciento-del-cuerpo-348119</link>
<guid>0b69b8ee1e975a3196d7ad15efce8541d</guid>
<pubDate>Wed, 13 Aug 2025 23:25:00 GMT</pubDate>
</item>

<item>
<title><![CDATA[JOSEFINA RODRÍGUEZ, PRESENTE EN LA INAUGURACIÓN DE LA XVI CONFERENCIA REGIONAL SOBRE LA MUJER DE AMÉRICA LATINA Y EL CARIBE]]></title>
<description>![](https://abctlax.com/wp-content/uploads/2025/08/7bb1390a-3d85-4ba3-93cb-43619d768b10.jpeg)

Desde Palacio Nacional, la Presidenta de México, Claudia Sheinbaum Pardo, inauguró la XVI Conferencia Regional sobre la Mujer de América Latina y el Caribe, reafirmando que "es tiempo de mujeres en México y en el mundo".</description>
<link>https://abctlax.com/josefina-rodriguez-presente-en-la-inauguracion-de-la-xvi-conferencia-regional-sobre-la-mujer-de-america-latina-y-el-caribe/</link>
<guid>f12edffa77606cd63c7caeee6f96ad62</guid>
<pubDate>Wed, 13 Aug 2025 21:52:35 GMT</pubDate>
</item>

<item>
<title><![CDATA[Juan Carlos Florián: "Me nombro en femenino porque soy una persona"]]></title>
<description>![](https://diariodelcauca.com.co/wp-content/uploads/2025/08/rump-2-38.png)

Juan Carlos Florián genera debate al expresar su deseo de ser nombrado en femenino, abordando temas de identidad de género y inclusión social.</description>
<link>https://diariodelcauca.com.co/juan-carlos-florian-me-nombro-en-femenino-porque-soy-una-persona/</link>
<guid>0bd92ad47ec08bae259776e58b3b12e3</guid>
<pubDate>Wed, 13 Aug 2025 21:21:52 GMT</pubDate>
</item>

<item>
<title><![CDATA[Industria farmacéutica revela "secreto" para que Megafarmacia en México no muera]]></title>
<description>![](https://siete24.mx/wp-content/uploads/2025/08/961597_Inauguracion-Megafarmacia_web.jpg)

La Megafarmacia, el almacén de medicamentos impulsado por el gobierno de México, apunta a ser la solución al desabasto, pero sin una planeación sólida ni mecanismos logísticos, "sigue siendo sólo una idea ambiciosa", advirtió Rafael Gual Cosío, director general de la Cámara Nacional de la Industria Farmacéutica.</description>
<link>https://siete24.mx/mexico/industria-farmaceutica-revela-secreto-para-que-megafarmacia-en-mexico-no-muera/</link>
<guid>e11b1d2cdb93ae54df20697c153ffef3</guid>
<pubDate>Wed, 13 Aug 2025 20:03:45 GMT</pubDate>
</item>

<item>
<title><![CDATA[Josefina Rodríguez, presente en la inauguración de la XVI Conferencia Regional sobre la Mujer de América Latina y el Caribe]]></title>
<description>![](https://gentetlx.com.mx/wp-content/uploads/2025/08/Claudia.png)

Desde Palacio Nacional, la Presidenta de México, Claudia Sheinbaum Pardo, inauguró la XVI Conferencia Regional sobre la Mujer de América Latina y el Caribe, un evento que reafirma que "es tiempo de mujeres en México y en el mundo".</description>
<link>https://gentetlx.com.mx/2025/08/13/josefina-rodriguez-presente-en-la-inauguracion-de-la-xvi-conferencia-regional-sobre-la-mujer-de-america-latina-y-el-caribe/</link>
<guid>c02add2b3d174391ea59808da840250c</guid>
<pubDate>Wed, 13 Aug 2025 19:07:05 GMT</pubDate>
</item>

<item>
<title><![CDATA[Ministerio de la Mujer organiza panel sobre las mujeres en la ciencia, la tecnología y la innovación en Conferencia Regional sobre la Mujer]]></title>
<description>![](http://www.presidencia.gob.do/sites/default/files/news/2025-08/NP%201.jpg)

En el marco de la XVI Conferencia Regional sobre la Mujer de América Latina y el Caribe, el Ministerio de la Mujer realizó un panel titulado "Mujeres en la ciencia, la tecnología y la innovación: clave para el empoderamiento económico y la igualdad en América Latina y el Caribe".</description>
<link>http://www.presidencia.gob.do/noticias/ministerio-de-la-mujer-organiza-panel-sobre-las-mujeres-en-la-ciencia-la-tecnologia-y-la</link>
<guid>d34f57259f3eaa06683784877dfa21d7</guid>
<pubDate>Wed, 13 Aug 2025 18:54:42 GMT</pubDate>
</item>

<item>
<title><![CDATA[Liderazgo de las mujeres en el sector salud: avances, retos y corresponsabilidad en los cuidados]]></title>
<description>![](https://consultorsalud.com.mx/wp-content/uploads/2025/08/Liderazgo-de-las-mujeres-en-el-sector-salud-avances-retos-y-corresponsabilidad-en-los-cuidados.jpg)

En el marco de la XVI Conferencia Regional sobre la Mujer de América Latina y el Caribe, se llevó a cabo el panel "Liderazgo de las mujeres en el sector de la salud: Recomendaciones para una sociedad de los cuidados", moderado por Gerry Eijkemans, directora del Departamento de Determinantes Sociales y Ambientales para la Equidad en la Salud de la OPS.</description>
<link>https://consultorsalud.com.mx/liderazgo-de-las-mujeres-en-el-sector-salud/</link>
<guid>c917dc588cb45ef34c07cc1f80612824</guid>
<pubDate>Wed, 13 Aug 2025 17:18:07 GMT</pubDate>
</item>

<item>
<title><![CDATA[Genéricos, motor del creciente mercado farmacéutico mexicano]]></title>
<description>![](https://imagenes.eleconomista.com.mx/files/image_1200_600/uploads/2025/05/15/682635235d735.png)

En un país donde las enfermedades crónico-degenerativas como la diabetes y la hipertensión afectan a millones y en un contexto donde no se logra poner fin a los problemas de desabasto en el sistema público, los medicamentos genéricos son un pilar para democratizar el acceso a la salud.</description>
<link>https://www.eleconomista.com.mx/opinion/genericos-motor-creciente-mercado-farmaceutico-mexicano-20250813-772506.html</link>
<guid>99b9ca2047cef3e528f016709de21d69</guid>
<pubDate>Wed, 13 Aug 2025 06:41:11 GMT</pubDate>
</item>

<item>
<title><![CDATA[Salud Pública solicita autopsia para determinar causas deceso de una mujer]]></title>
<description>![](https://noticentro.com.do/wp-content/uploads/2025/08/SUunKzp6L_1300x655__1.jpg)

El Ministerio de Salud informó que no hay evidencia por el momento de que una mujer de 61 años falleciera por causas relacionadas con bacterias, solicitando autopsia para determinar las causas exactas del deceso.</description>
<link>https://noticentro.com.do/salud-publica-solicita-autopsia-para-determinar-causas-deceso-de-una-mujer/</link>
<guid>07f0158cac7fa4ebab115c9dff369aba</guid>
<pubDate>Wed, 13 Aug 2025 01:52:57 GMT</pubDate>
</item>

<item>
<title><![CDATA[Atropellan a mujer en zona industrial de Nogales; conductor detenido]]></title>
<description>![](https://eldiariodesonora.com.mx/uploads/images/migration/image_750x415_1755039355784.webp)

La víctima, de 28 años, fue proyectada varios metros por una camioneta de carga en la zona industrial de Nogales; permanece grave en el IMSS. El conductor fue detenido.</description>
<link>https://eldiariodesonora.com.mx/nogales/2025/08/12/atropellan-mujer-zona-industrial-nogales-conductor-detenido.html</link>
<guid>941c8202c49470cffe891aaa61e0a533</guid>
<pubDate>Tue, 12 Aug 2025 22:57:20 GMT</pubDate>
</item>

<item>
<title><![CDATA[Amkie Gamus: Moda sustentable y de proceso artesanal hecha en México]]></title>
<description>![](https://www.hola.com/horizon/landscape/f90adf2824ac-retrato.jpg?im=Resize=(1200))

Conoce la historia de Amkie Gamus, marca de moda sustentable que combina procesos artesanales tradicionales mexicanos con diseño contemporáneo, promoviendo el trabajo de mujeres artesanas.</description>
<link>https://www.hola.com/us-es/moda/20250812849839/amkie-gamus-moda-sustentable-hecha-en-mexico/</link>
<guid>cf6a7c3c9b0107de95137a3332c785b8</guid>
<pubDate>Tue, 12 Aug 2025 22:42:13 GMT</pubDate>
</item>

<item>
<title><![CDATA[Salud Pública solicitó autopsia para aclarar fallecimiento de mujer que presentó gastroenteritis]]></title>
<description>![](https://listindiario.com/files/main_image/uploads/2022/08/22/642ffff32e5e3.jpeg)

"Hasta el momento, ni el equipo médico tratante ni el equipo técnico del Ministerio de Salud han determinado que se trate de la bacteria mencionada en los rumores", indicó el MSP a través de un comunicado oficial.</description>
<link>https://listindiario.com/la-republica/sector-salud/20250812/ministerio-salud-solicito-autopsia-fallecimiento-mujer-gastroenteritis_869941.html</link>
<guid>742deb11ed7db1d31cf8556fd693245a</guid>
<pubDate>Tue, 12 Aug 2025 22:12:13 GMT</pubDate>
</item>

<item>
<title><![CDATA[Instituto Nacional de Rehabilitación patenta estimulador neuromuscular para revolucionar la rehabilitación en México]]></title>
<description>![](https://consultorsalud.com.mx/wp-content/uploads/2025/08/Instituto-Nacional-de-Rehabilitacio%CC%81n-patenta-estimulador-neuromuscular-para-revolucionar-la-rehabilitacio%CC%81n-en-Me%CC%81xico.jpg)

El Instituto Nacional de Rehabilitación Luis Guillermo Ibarra Ibarra marcó un hito en la tecnología médica nacional al obtener la patente por un estimulador eléctrico funcional no invasivo, con un costo de producción hasta 60% menor que los equipos importados.</description>
<link>https://consultorsalud.com.mx/estimulador-neuromuscular-rehabilitacion/</link>
<guid>31d460792186cc82c9bc039134843952</guid>
<pubDate>Tue, 12 Aug 2025 15:43:55 GMT</pubDate>
</item>

<item>
<title><![CDATA[Inclusión financiera y empoderamiento, una meta lejana para las mujeres en Kenia]]></title>
<description>![](https://ipsnoticias.net/wp-content/uploads/2025/08/Mujeres-de-Kenia-con-exclusion-financiera.jpeg)

Un niño de dos años llora sin cesar mientras su madre atiende a los clientes que compran verduras frente a su puesto en las afueras de Nairobi. Esther, de 25 años, representa a millones de mujeres que enfrentan barreras para el acceso financiero y el empoderamiento económico.</description>
<link>https://ipsnoticias.net/2025/08/inclusion-financiera-y-empoderamiento-una-meta-lejana-para-las-mujeres-en-kenia/</link>
<guid>f0b85db3febc132f82a048159dff148d</guid>
<pubDate>Tue, 12 Aug 2025 12:43:43 GMT</pubDate>
</item>

<item>
<title><![CDATA[La FAO presenta plataforma para el empoderamiento de mujeres rurales de América Latina]]></title>
<description>![](https://valor-compartido.com/wp-content/uploads/2025/08/Screenshot_36.jpg)

La Organización de las Naciones Unidas para la Alimentación y la Agricultura (FAO) presentó la nueva Plataforma Regional para el Empoderamiento de mujeres rurales, una iniciativa que busca fortalecer la participación femenina en el sector agrícola latinoamericano.</description>
<link>https://valor-compartido.com/la-fao-presenta-plataforma-para-el-empoderamiento-de-mujeres-rurales-de-america-latina/</link>
<guid>2334fbac6482130c8f206d87f0c24c7b</guid>
<pubDate>Tue, 12 Aug 2025 12:43:00 GMT</pubDate>
</item>

<item>
<title><![CDATA[¿Cómo han cambiado los referentes de la industria de la salud en los últimos años?]]></title>
<description>Los puntajes de referencia para las carreras de salud son siempre altos, especialmente en medicina y odontología, con un puntaje promedio de 9 puntos/asignatura para poder aprobar el examen de ingreso a la universidad, reflejando la creciente demanda y competitividad del sector.</description>
<link>https://www.vietnam.vn/es/diem-chuan-nhom-nganh-suc-khoe-nhung-nam-gan-day-thay-doi-ra-sao</link>
<guid>0c252d10d6efa45e01b45e3dedd96519</guid>
<pubDate>Tue, 12 Aug 2025 08:28:00 GMT</pubDate>
</item>

<item>
<title><![CDATA[¿Farmacéuticas mexicanas? No, gracias]]></title>
<description>![](https://www.jornada.com.mx/ndjsimg/images/jornada/jornadaimg/farmaceuticas-mexicanas-no-gracias/farmaceuticas-mexicanas-no-gracias_6c910a0e-78a4-48d5-9270-14c17edb82d6_media)

Análisis crítico sobre los desafíos que enfrentan las empresas farmacéuticas mexicanas en el mercado nacional, cuestionando las políticas gubernamentales y los enjuagues fundamentalmente mercantiles en el sector salud.</description>
<link>https://www.jornada.com.mx/noticia/2025/08/12/opinion/farmaceuticas-mexicanas-no-gracias</link>
<guid>8bcb0a2a541bed8590093b46553542c7</guid>
<pubDate>Tue, 12 Aug 2025 06:01:00 GMT</pubDate>
</item>

<item>
<title><![CDATA[Apuesta de la industria farmacéutica]]></title>
<description>![](https://lacronicadehoy-lacronicadehoy-prod.web.arc-cdn.net/resizer/v2/IZDDAYKUPNHIVJH57WIFLQHSWY.jpg?smart=true&auth=4fde75029836b183b96d3fcecbc16058398f6726a742b2ddde57cd5ee850f700&width=1200&height=630)

Esta inversión incluye la construcción de una nueva planta en el Estado de Hidalgo para la producción de medicamentos y recursos para la investigación médica, representando una apuesta importante del sector farmacéutico en México.</description>
<link>https://lacronicadehoy.com.mx/opinion/apuesta-de-la-industria-farmaceutica</link>
<guid>a3b8b2c7c8d9f0e1f2a3b4c5d6e7f8g9</guid>
<pubDate>Tue, 12 Aug 2025 01:00:00 GMT</pubDate>
</item>

<item>
<title><![CDATA[Centro de excelencia en telemedicina: México avanza en salud digital]]></title>
<description>México inaugura un centro de excelencia en telemedicina que promete revolucionar la atención médica a distancia, especialmente beneficiando a mujeres en zonas rurales que enfrentan barreras para acceder a servicios de salud especializados.</description>
<link>https://consultorsalud.com.mx/centro-excelencia-telemedicina-mexico/</link>
<guid>h9i8j7k6l5m4n3o2p1q0r9s8t7u6v5w4</guid>
<pubDate>Mon, 11 Aug 2025 20:15:00 GMT</pubDate>
</item>

<item>
<title><![CDATA[Mujeres científicas mexicanas destacan en investigación biotecnológica internacional]]></title>
<description>Un grupo de científicas mexicanas lidera investigaciones pioneras en biotecnología aplicada a la salud femenina, desarrollando nuevos tratamientos específicos para enfermedades que afectan principalmente a mujeres, posicionando a México como referente en investigación de género.</description>
<link>https://ciencia.unam.mx/mujeres-cientificas-biotecnologia</link>
<guid>x5y4z3a2b1c0d9e8f7g6h5i4j3k2l1m0</guid>
<pubDate>Mon, 11 Aug 2025 16:30:00 GMT</pubDate>
</item>

</channel>
</rss>`;

async function loadNewsFromRSS() {
  try {
    console.log('Processing RSS feed...');
    const items = await processRSSFeed(rssContent);
    console.log(`Processed ${items.length} items from RSS feed`);
    
    console.log('Inserting articles into database...');
    const insertedCount = await insertArticlesFromRSS(items);
    console.log(`Successfully inserted ${insertedCount} articles`);
    
    return insertedCount;
  } catch (error) {
    console.error('Error loading RSS news:', error);
    throw error;
  }
}

// Execute the RSS loading
loadNewsFromRSS()
  .then((count) => {
    console.log(`Process completed successfully. ${count} articles loaded.`);
    process.exit(0);
  })
  .catch((error) => {
    console.error('Failed to load RSS news:', error);
    process.exit(1);
  });