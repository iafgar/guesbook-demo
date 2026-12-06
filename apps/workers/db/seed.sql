-- Datos de ejemplo para que el libro de visitas no se vea vacío.
-- OJO: borra todos los mensajes existentes antes de insertar.

DELETE FROM messages;

INSERT INTO messages (name, email, homepage, location, mood, body, ip_hash, created_at) VALUES
('El Webmaster', 'webmaster@libro-de-visitas.test', NULL, 'Ciudad de México', 'feliz',
 '¡Bienvenidos a mi nuevo libro de visitas! Después de tres noches peleándome con el HTML, por fin quedó. Firmen y díganme qué les parece. ^_^',
 'seed', strftime('%s', '2001-02-14 20:15:00')),

('xX_DarkAngel_Xx', 'darkangel@hotmail.test', 'http://geocities.test/darkangel', 'Monterrey', 'nostalgico',
 'hola!!! me encanta tu pagina, esta super padre. ya la agregue a mis favoritos. pasa a ver la mia y firma mi libro tambien!!',
 'seed', strftime('%s', '2001-03-02 01:42:00')),

('María', 'maria@example.test', NULL, 'Guadalajara', 'feliz',
 'Qué bonita página. Me recordó a las tardes que me conectaba desde la escuela. El contador de visitas quedó padrísimo.',
 'seed', strftime('%s', '2002-07-19 18:05:00')),

('NetscapeFan99', NULL, 'http://netscape-fan.test', 'Internet', 'gracioso',
 'Mejor visto en Netscape Navigator 4.0, sin duda. Internet Explorer 6 se ve raro, pero igual funciona. ¡Larga vida al MIDI!',
 'seed', strftime('%s', '2002-11-08 23:59:00')),

('Lupita', 'lupita@example.test', NULL, 'Puebla', 'feliz',
 '¡Ya firmé! Pásate por mi página de recetas, tengo un pastel de elote que te va a encantar.',
 'seed', strftime('%s', '2003-01-25 14:30:00')),

('El Compa Güero', NULL, NULL, 'Tijuana', 'gracioso',
 'Buenas tardes, vengo del webring. 10/10 el fondo de estrellitas. Le falta música de fondo, pero se perdona.',
 'seed', strftime('%s', '2003-06-12 03:17:00')),

('Ana', 'ana@example.test', 'http://ana.example.test', 'Querétaro', 'nostalgico',
 'Encontré esta página por casualidad y me quedé leyendo todos los mensajes. Qué bonito es Internet cuando no hay algoritmos.',
 'seed', strftime('%s', '2004-09-03 12:00:00')),

('Carlos', NULL, NULL, 'Mérida', 'neutral',
 'Firmo para que no digan que no firmé. Saludos desde el cibercafé. La conexión aquí es lentísima.',
 'seed', strftime('%s', '2005-04-21 16:48:00')),

('Fan del GIF', NULL, 'http://gif-forever.test', 'Mundo', 'feliz',
 'Tu página necesita más GIFs animados de estrellitas y un gato que diga "under construction". Es una sugerencia constructiva.',
 'seed', strftime('%s', '2006-08-30 10:10:00')),

('Tía Rosa', 'tia.rosa@example.test', NULL, 'León', 'feliz',
 'Muy bonita tu página, mijo. ¿Ya comiste? Bendiciones.',
 'seed', strftime('%s', '2008-12-24 21:00:00')),

('Visitante del futuro', NULL, NULL, 'Tu navegador', 'nostalgico',
 'Llegué aquí desde un enlace roto de un foro de 2004. Increíble que todavía funcione. Firmo antes de que cierren la página.',
 'seed', unixepoch() - 172800),

('Una persona real', 'real@example.test', NULL, 'En algún lugar', 'feliz',
 'Este mensaje se generó hace unas horas para que veas la etiqueta de ¡NUEVO! y pruebes el formulario. ¡Deja el tuyo!',
 'seed', unixepoch() - 3600);
