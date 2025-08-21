// RUTA: constants.ts

// Solo mantén las constantes que no dependen de datos de Supabase
export const MAX_SCORE = 5;
export const MIN_SCORE = 1;

// ORDEN DE EVALUADORES EN LA UI
export const EVALUATOR_ORDER = [
    'Autoevaluacion',
    'Manager',
    'Par',
    'Subordinado',
    'Otro',
    'promedio',
    'perfil_ideal'
];

// Paleta de colores para asignar a evaluadores
const DYNAMIC_COLOR_PALETTE = [
    '#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#a855f7',
    '#ec4899', '#6366f1', '#22d3ee', '#facc15', '#fb923c'
];

export const getDynamicColor = (evaluatorName: string): string => {
    switch (evaluatorName) {
        case 'Autoevaluacion':
            return '#3B82F6'; // Azul
        case 'Manager':
            return '#EF4444'; // Rojo
        case 'Par':
            return '#10B981'; // Verde
        case 'Subordinado':
            return '#F59E0B'; // Ámbar
        case 'Otro':
             return '#8B5CF6'; // Púrpura
        case 'promedio':
            return '#6B7280'; // Gris
        case 'perfil_ideal':
            return '#22C55E'; // Verde brillante
        default:
            // Generar color determinista para evaluadores no conocidos
            let hash = 0;
            for (let i = 0; i < evaluatorName.length; i++) {
                const char = evaluatorName.charCodeAt(i);
                hash = (hash << 5) - hash + char;
                hash |= 0;
            }
            const index = Math.abs(hash) % DYNAMIC_COLOR_PALETTE.length;
            return DYNAMIC_COLOR_PALETTE[index];
    }
};

// --- NUEVO --- Paleta de colores para los textos de comportamiento en el acordeón
export const BEHAVIOR_TEXT_COLORS = [
    'text-sky-300',
    'text-emerald-300',
    'text-amber-300',
    'text-fuchsia-300',
    'text-rose-300',
];

// --- NUEVO --- Paletas de colores para WordCloud
export const STRENGTHS_WORDCLOUD_PALETTE = ['#22c55e', '#10b981', '#3b82f6', '#6366f1', '#22d3ee'];
export const OPPORTUNITIES_WORDCLOUD_PALETTE = ['#f59e0b', '#fb923c', '#ef4444', '#ec4899', '#f43f5e'];

// --- NUEVO --- Lista de stopwords en español
export const SPANISH_STOPWORDS = new Set([
  'a', 'actualmente', 'acuerdo', 'adelante', 'ademas', 'además', 'afirmó', 'agregó', 'ahi', 'ahí', 'ahora',
  'al', 'algo', 'algun', 'alguna', 'algunas', 'alguno', 'algunos', 'alrededor', 'ambos', 'ante', 'anterior',
  'antes', 'apenas', 'aproximadamente', 'aquel', 'aquella', 'aquellas', 'aquello', 'aquellos', 'aqui', 'aquí',
  'arriba', 'aseguró', 'asi', 'así', 'atras', 'aun', 'aún', 'aunque', 'b', 'bajo', 'bastante', 'bien', 'c',
  'cada', 'casi', 'cerca', 'cierto', 'cinco', 'comentó', 'como', 'cómo', 'con', 'conocer', 'conseguir',
  'considera', 'consideró', 'consigo', 'consigue', 'consiguen', 'consigues', 'contigo', 'contra', 'creo',
  'cual', 'cuales', 'cualquier', 'cuando', 'cuanto', 'cuatro', 'cuenta', 'd', 'da', 'dado', 'dan', 'dar',
  'de', 'debajo', 'debe', 'deben', 'debido', 'decir', 'dejó', 'del', 'demás', 'demas', 'dentro', 'desde',
  'despues', 'después', 'dice', 'dicen', 'dicho', 'dieron', 'diferente', 'diferentes', 'dijeron', 'dijo',
  'dio', 'donde', 'dos', 'durante', 'e', 'ejemplo', 'el', 'él', 'ella', 'ellas', 'ello', 'ellos', 'embargo',
  'empezar', 'empleais', 'emplean', 'emplear', 'empleas', 'empleo', 'en', 'encima', 'entonces', 'entre',
  'era', 'eramos', 'eran', 'eras', 'eres', 'es', 'esa', 'esas', 'ese', 'eso', 'esos', 'esta', 'está', 'estaba',
  'estaban', 'estado', 'estados', 'estais', 'estamos', 'estan', 'están', 'estar', 'estará', 'estas', 'éstas',
  'este', 'éste', 'esto', 'estos', 'éstos', 'estoy', 'estuvo', 'etc', 'ex', 'existe', 'existen', 'explicó',
  'expresó', 'f', 'fin', 'fue', 'fuera', 'fueron', 'fui', 'fuimos', 'g', 'general', 'gran', 'grandes', 'gueno',
  'h', 'ha', 'habia', 'había', 'habian', 'habían', 'haber', 'habrá', 'hace', 'haceis', 'hacemos', 'hacen',
  'hacer', 'hacerlo', 'haces', 'hacia', 'haciendo', 'hago', 'han', 'hasta', 'hay', 'haya', 'he', 'hecho',
  'hemos', 'hicieron', 'hizo', 'hoy', 'hubo', 'i', 'igual', 'incluso', 'indicó', 'informó', 'intenta',
  'intentais', 'intentamos', 'intentan', 'intentar', 'intentas', 'intento', 'ir', 'j', 'junto', 'k', 'l', 'la',
  'lado', 'largo', 'las', 'le', 'lejos', 'les', 'llegó', 'lleva', 'llevar', 'lo', 'los', 'luego', 'lugar',
  'm', 'mal', 'manera', 'manifestó', 'mas', 'más', 'mayor', 'me', 'mediante', 'medio', 'mejor', 'mencionó',
  'menos', 'menudo', 'mi', 'mí', 'mia', 'mía', 'mias', 'mías', 'mientras', 'mio', 'mío', 'mios', 'míos', 'mis',
  'misma', 'mismas', 'mismo', 'mismos', 'modo', 'momento', 'mucha', 'muchas', 'muchisimo', 'mucho', 'muchos',
  'muy', 'n', 'nada', 'nadie', 'ni', 'ningun', 'ninguna', 'ningunas', 'ninguno', 'ningunos', 'no', 'nos',
  'nosotras', 'nosotros', 'nuestra', 'nuestras', 'nuestro', 'nuestros', 'nueva', 'nuevas', 'nuevo', 'nuevos',
  'nunca', 'o', 'ocho', 'os', 'otra', 'otras', 'otro', 'otros', 'p', 'pais', 'para', 'parece', 'parte',
  'partir', 'pasada', 'pasado', 'peor', 'pero', 'pesar', 'poca', 'pocas', 'poco', 'pocos', 'podeis', 'podemos',
  'poder', 'podra', 'podrá', 'podran', 'podrán', 'podria', 'podría', 'podriais', 'podriamos', 'podrian',
  'podrían', 'podrias', 'poner', 'por', 'porque', 'posible', 'pronto', 'proximo', 'próximo', 'puede', 'pueden',
  'puedo', 'pues', 'q', 'qeu', 'que', 'qué', 'quedo', 'queremos', 'quien', 'quién', 'quienes', 'quienesquiera',
  'quienquiera', 'quiero', 'r', 'realizado', 'realizar', 'realizó', 'respecto', 's', 'sabe', 'sabeis',
  'sabemos', 'saben', 'saber', 'sabes', 'se', 'sea', 'sean', 'segun', 'según', 'segunda', 'segundo', 'seis',
  'señaló', 'ser', 'sera', 'será', 'seran', 'serán', 'seria', 'sería', 'si', 'sí', 'siempre', 'siendo', 'sido',
  'siete', 'sigue', 'siguiente', 'sin', 'sino', 'sobre', 'sois', 'sola', 'solamente', 'solas', 'solo', 'sólo',
  'solos', 'somos', 'son', 'soy', 'su', 'sus', 'suya', 'suyas', 'suyo', 'suyos', 't', 'tal', 'tambien', 'también',
  'tampoco', 'tan', 'tanto', 'te', 'tendrá', 'tendran', 'tendrán', 'teneis', 'tenemos', 'tener', 'tenga',
  'tengais', 'tengamos', 'tengan', 'tengo', 'tenia', 'tenía', 'tenian', 'tenían', 'tenido', 'tercera', 'ti',
  'tiene', 'tienen', 'tienes', 'toda', 'todas', 'todavia', 'todavía', 'todo', 'todos', 'tomar', 'total',
  'trabaja', 'trabajais', 'trabajamos', 'trabajan', 'trabajar', 'trabajas', 'trabajo', 'tras', 'trata',
  'través', 'tres', 'tu', 'tú', 'tus', 'tuya', 'tuyo', 'tuyos', 'u', 'ultima', 'última', 'ultimas', 'últimas',
  'ultimo', 'último', 'ultimos', 'últimos', 'un', 'una', 'unas', 'uno', 'unos', 'usa', 'usais', 'usamos',
  'usan', 'usar', 'usas', 'uso', 'usted', 'ustedes', 'v', 'va', 'vais', 'valor', 'vamos', 'van', 'varias',
  'varios', 'vaya', 'veces', 'ver', 'verdad', 'verdadera', 'verdadero', 'vez', 'vosotras', 'vosotros', 'voy',
  'vuestra', 'vuestras', 'vuestro', 'vuestros', 'w', 'x', 'y', 'ya', 'yo', 'z'
]);

export const EVALUATION_CYCLES = [
    '2024-Q1',
    '2024-Q2',
    '2024-Q3',
    '2024-Q4'
];
export const CURRENT_CYCLE = '2024-Q1';