export interface Competency {
    id: string;
    name: string;
    description: string;
    shortName: string;
}

/**
 * Interfaz refactorizada para ScoreSet.
 * Utiliza una firma de índice para permitir cualquier nombre de evaluador como clave.
 * Esto hace que la estructura sea agnóstica a los tipos de evaluador.
 */
export interface ScoreSet {
  [evaluatorName: string]: number | undefined;
}

export interface QualitativeFeedback {
    strengths: string[];
    areasForImprovement: string[];
    generalComments?: string[];
}

export interface EvaluationData {
    evaluatedPersonName: string;
    evaluationTitle: string;
    evaluationDate: string;
    position: string;
    department?: string;
    competenciesScores: Record<string, ScoreSet>;
    qualitativeFeedback: QualitativeFeedback;
    metadata?: {
        totalEvaluadores: number;
        evaluadoresCompletados: number;
        scoreGeneralPromedio: number;
        radarChartData?: any;
    };
}

export interface EmployeeInfo {
  email: string;
  fullName: string;
  position: string;
  department: string; // <- AÑADIDO
  cycle: string;
  employeeId?: string;
  scoreGeneral?: number;
}

/**
 * Tipo de datos para el gráfico de araña.
 * También utiliza una firma de índice para los evaluadores.
 */
export interface SpiderChartDataItem {
    subject: string;
    fullMark: number;
    [evaluatorName: string]: number | string | undefined; // Se añade | undefined
}

export interface BarChartDataItem {
    name: string;
    score?: number;
}

/**
 * Tipo de datos para el gráfico de coordenadas paralelas.
 * También utiliza una firma de índice para los evaluadores.
 */
export interface HorizontalParallelChartDataPoint {
    competencyShortName: string;
    [evaluatorName: string]: number | string | undefined;
}

export interface HeatmapDataItem {
    competencyId: string;
    competencyName: string;
    scores: ScoreSet;
}

export interface CycleComparisonData {
    cycle: string;
    [competencyShortName: string]: string | number | undefined;
}

export interface HeatmapRow {
    e_id: string;
    evaluado: string;
    puesto: string;
    departamento: string;
    competencia: string;
    orden_display: number;
    Autoevaluacion: number | null;
    Manager: number | null;
    Par: number | null;
    Subordinado: number | null;
    Otro: number | null;
    promedio: number | null;
    perfil_ideal: number;
}

export interface RadarChartData {
    tipo_relacion: string;
    valores: number[];
    competencias: string[];
}

export interface Comentario360 {
    tipo_comentario: 'fortaleza' | 'area_mejora' | 'general';
    comentario_texto: string;
}

export interface CompetencyAnalysisData {
    competencia_id: string;
    competencia_nombre: string;
    scores_por_evaluador: {
        tipo_evaluador: string;
        score_promedio: number;
        num_evaluadores: number;
    }[];
    comentarios: string[];
}

export interface EmployeeCompleteness {
    hasData: boolean;
    missingEvaluators: string[];
    completionPercentage: number;
}