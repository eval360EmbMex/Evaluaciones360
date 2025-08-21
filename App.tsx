import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { FC } from 'react';
// Servicios
import { fetchEmployees, fetchEvaluationData, fetchCompetencies } from '@/services/supabaseService';
import { exportToPDF } from '@/services/exportService';
import { analyzeThemesFromText, AnalyzedTheme } from '@/services/geminiService'; // MEJORA: Importar nueva función y tipo
// Componentes de UI
import { EmployeeSelector } from '@/components/EmployeeSelector';
import { CustomSpiderChart } from '@/components/SpiderChart';
import { HeatmapChart } from '@/components/HeatmapChart';
import { MetricsPanel } from '@/components/MetricsPanel';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorDisplay } from '@/components/ErrorDisplay';
import { ChartSkeleton } from '@/components/ChartSkeleton';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { CustomBarChart } from '@/components/BarChart';
import { CompetencyAccordion } from '@/components/CompetencyAccordion';
import { AnimatedCard } from '@/components/AnimatedCard';
import { InfoTooltip } from '@/components/InfoTooltip';
import { VerticalParallelCoordinatesChart } from '@/components/VerticalParallelCoordinatesChart';
// Tipos de datos
import {
    EmployeeInfo,
    EvaluationData,
    SpiderChartDataItem,
    HeatmapDataItem,
    BarChartDataItem,
    HorizontalParallelChartDataPoint,
    Competency,
    ScoreSet
} from '@/types';
// Constantes
import { MAX_SCORE } from '@/constants';

// --- Iconos para la UI (Componentes locales) ---
const UserCircleIcon: FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.982 18.725A7.488 7.488 0 0 0 12 15.75a7.488 7.488 0 0 0-5.982 2.975m11.963 0a9 9 0 1 0-11.963 0m11.963 0A8.966 8.966 0 0 1 12 21a8.966 8.966 0 0 1-5.982-2.275M15 9.75a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
    </svg>
 );
const CalendarDaysIcon: FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5v-.008ZM7.5 12h.008v.008H7.5v-.008ZM9.75 12h.008v.008H9.75v-.008ZM14.25 15h.008v.008H14.25v-.008ZM14.25 12h.008v.008H14.25v-.008ZM16.5 15h.008v.008H16.5v-.008ZM16.5 12h.008v.008H16.5v-.008Z" />
    </svg>
 );
const DocumentArrowDownIcon: FC<{ className?: string }> = ({ className = "w-5 h-5" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3" /></svg>
 );
const ChevronRightIcon: FC<{ className?: string }> = ({ className = "w-4 h-4 text-slate-500" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
 );

// MEJORA: Componente para mostrar los temas analizados por la IA
const AnalyzedThemesDisplay: FC<{ themes: AnalyzedTheme[], isLoading: boolean }> = ({ themes, isLoading }) => {
    if (isLoading) {
        return <p className="text-slate-400 text-center p-4">Analizando temas con IA...</p>;
    }
    if (!themes || themes.length === 0) {
        return <p className="text-slate-400 italic text-center p-4">No hay suficientes comentarios para un análisis temático.</p>;
    }

    const sentimentStyle = (sentiment: string) => {
        switch (sentiment) {
            case 'positivo': return 'bg-green-500/10 text-green-400 border-green-500/30';
            case 'negativo': return 'bg-red-500/10 text-red-400 border-red-500/30';
            default: return 'bg-slate-500/10 text-slate-400 border-slate-500/30';
        }
    };

    return (
        <div className="space-y-4">
            {themes.map((item, index) => (
                <div key={index} className="bg-slate-800/50 p-4 rounded-lg border border-slate-700 transition-all hover:bg-slate-800">
                    <div className="flex justify-between items-start mb-2 flex-wrap gap-2">
                        <h4 className="text-lg font-semibold text-sky-300">{item.theme}</h4>
                        <span className={`px-2 py-1 text-xs font-bold rounded-full ${sentimentStyle(item.sentiment)}`}>
                            {item.sentiment.charAt(0).toUpperCase() + item.sentiment.slice(1)}
                        </span>
                    </div>
                    <p className="text-sm text-slate-400 mb-3 italic border-l-2 border-sky-800 pl-3">"{item.example}"</p>
                    <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-xs text-slate-500 font-semibold">Palabras Clave:</span>
                        {item.keywords.map(kw => <span key={kw} className="bg-slate-700 text-slate-300 text-xs px-2 py-0.5 rounded-md">{kw}</span>)}
                    </div>
                </div>
            ))}
        </div>
    );
};

const AppContent: FC = () => {
    // Estado centralizado
    const [employees, setEmployees] = useState<EmployeeInfo[]>([]);
    const [selectedEmployeeEmail, setSelectedEmployeeEmail] = useState<string | null>(null);
    const [evaluationData, setEvaluationData] = useState<EvaluationData | null>(null);
    const [competenciesData, setCompetenciesData] = useState<Competency[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [isExporting, setIsExporting] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedCompetencyId, setSelectedCompetencyId] = useState<string | null>(null);
    const [isEmployeePanelOpen, setIsEmployeePanelOpen] = useState(false);
    
    // MEJORA: Estado para los temas analizados por la IA
    const [analyzedThemes, setAnalyzedThemes] = useState<AnalyzedTheme[]>([]);
    const [isAnalyzingThemes, setIsAnalyzingThemes] = useState<boolean>(false);

    const reportContentRef = useRef<HTMLDivElement>(null);

    // Cargar datos iniciales
    useEffect(() => {
        const loadInitialData = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const competencias = await fetchCompetencies();
                setCompetenciesData(competencias);
                
                if (competencias.length > 0) {
                    setSelectedCompetencyId(competencias[0].id);
                }

                const employeeList = await fetchEmployees();
                setEmployees(employeeList);

                if (employeeList.length === 0) {
                    setError("No se encontraron empleados para mostrar.");
                }
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Ocurrió un error desconocido';
                setError(`Error inicial: ${errorMessage}`);
            } finally {
                setIsLoading(false);
            }
        };
        loadInitialData();
    }, []);

    // MEJORA: useEffect para análisis de IA cuando los datos de evaluación cambian
    useEffect(() => {
        const processQualitativeData = async () => {
            if (evaluationData?.qualitativeFeedback) {
                const allComments = [
                    ...(evaluationData.qualitativeFeedback.strengths || []),
                    ...(evaluationData.qualitativeFeedback.areasForImprovement || []),
                    ...(evaluationData.qualitativeFeedback.generalComments || [])
                ].filter(comment => typeof comment === 'string' && comment.trim() !== ''); // Asegurarse de que son comentarios de texto

                if (allComments.length > 0) {
                    setIsAnalyzingThemes(true);
                    const themes = await analyzeThemesFromText(allComments, 5);
                    setAnalyzedThemes(themes);
                    setIsAnalyzingThemes(false);
                } else {
                    setAnalyzedThemes([]);
                }
            }
        };
        processQualitativeData();
    }, [evaluationData]);

    // Callbacks
    const handleEmployeeSelect = useCallback(async (email: string) => {
        if (email === selectedEmployeeEmail) return;

        setIsLoading(true);
        setError(null);
        setEvaluationData(null);
        setAnalyzedThemes([]); // Limpiar temas anteriores
        setSelectedEmployeeEmail(email);

        try {
            const evalData = await fetchEvaluationData(email, competenciesData);
            setEvaluationData(evalData);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Ocurrió un error desconocido';
            setError(`Error al cargar datos de ${email}: ${errorMessage}`);
        } finally {
            setIsLoading(false);
        }
    }, [selectedEmployeeEmail, competenciesData]);

    const handleExport = useCallback(async () => {
        if (!reportContentRef.current) return;
        setIsExporting(true);
        setError(null);
        const employeeName = evaluationData?.evaluatedPersonName || "report";
        const cycle = evaluationData?.evaluationTitle || "feedback";
        const fileName = `Reporte_360_${employeeName.replace(/\s/g, '_')}_${cycle.replace(/\s/g, '_')}.pdf`;
        try {
            await exportToPDF(reportContentRef.current, fileName);
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : "Error desconocido durante la exportación.";
            setError(`Fallo al exportar: ${errorMessage}`);
        } finally {
            setIsExporting(false);
        }
    }, [evaluationData]);

    const handleSelectCompetency = useCallback((id: string) => {
        setSelectedCompetencyId(id);
    }, []);

    // Datos memoizados
    const metricsPanelScores = useMemo(() => evaluationData?.competenciesScores || {}, [evaluationData]);

    const spiderChartData = useMemo((): SpiderChartDataItem[] => {
        if (!evaluationData || !competenciesData) return [];
        return competenciesData.map(comp => {
            const scores = evaluationData.competenciesScores[comp.id] || {};
            return { subject: comp.shortName, 'Autoevaluacion': scores['Autoevaluacion'], 'Manager': scores['Manager'], 'Par': scores['Par'], 'Subordinado': scores['Subordinado'], 'Otro': scores['Otro'], 'promedio': scores['promedio'], fullMark: MAX_SCORE };
        });
    }, [evaluationData, competenciesData]);

    const heatmapData = useMemo((): HeatmapDataItem[] => {
        if (!evaluationData || !competenciesData) return [];
        return competenciesData.map(comp => ({ competencyId: comp.id, competencyName: comp.name, scores: evaluationData.competenciesScores[comp.id] || {} }));
    }, [evaluationData, competenciesData]);

    const horizontalParallelChartData = useMemo((): HorizontalParallelChartDataPoint[] => {
        if (!evaluationData || !competenciesData) return [];
        return competenciesData.map(comp => {
            const scores = evaluationData.competenciesScores[comp.id] || {};
            return { competencyShortName: comp.shortName, 'Autoevaluacion': scores['Autoevaluacion'], 'Manager': scores['Manager'], 'Par': scores['Par'], 'Subordinado': scores['Subordinado'], 'Otro': scores['Otro'] };
        });
    }, [evaluationData, competenciesData]);

    const barChartDataForSelectedCompetency = useMemo((): BarChartDataItem[] => {
        if (!evaluationData || !selectedCompetencyId) return [];
        const scores = evaluationData.competenciesScores[selectedCompetencyId] || {};
        return Object.entries(scores)
            .map(([evaluator, score]) => ({ name: evaluator, score }))
            .filter(item => item.score !== undefined);
    }, [evaluationData, selectedCompetencyId]);

    const selectedCompetency = useMemo(() => {
        return competenciesData.find(c => c.id === selectedCompetencyId) || null;
    }, [competenciesData, selectedCompetencyId]);

    const currentEmployeeInfo = useMemo(() => {
        return employees.find(e => e.email === selectedEmployeeEmail);
    }, [employees, selectedEmployeeEmail]);

    const getTopCompetencies = useCallback((
        scores: Record<string, ScoreSet>,
        type: 'strengths' | 'weaknesses',
        count: number = 3
    ) => {
        const competencyScores = Object.entries(scores)
            .map(([id, scoreSet]) => ({
                id,
                name: competenciesData.find(c => c.id === id)?.name || 'Unknown',
                score: scoreSet['promedio'],
            }))
            .filter(item => item.score !== undefined && item.score !== null);

        if (type === 'strengths') {
            competencyScores.sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
        } else {
            competencyScores.sort((a, b) => (a.score ?? 5) - (b.score ?? 5));
        }
        
        return competencyScores.slice(0, count);
    }, [competenciesData]);

    const renderContent = () => {
        if (isLoading && !evaluationData) {
            return <div className="flex justify-center items-center h-[calc(100vh-80px)]"><LoadingSpinner /></div>;
        }
    
        if (!evaluationData) {
            if (error) {
                return (
                    <div className="flex justify-center items-center h-[calc(100vh-80px)]">
                        <ErrorDisplay message={error} />
                    </div>
                );
            }
            return (
                <div className="flex flex-col justify-center items-center h-[calc(100vh-80px)] text-center p-4">
                    <UserCircleIcon className="w-16 h-16 text-slate-500 mb-4" />
                    <h2 className="text-2xl font-semibold text-sky-400">Selecciona un empleado para comenzar</h2>
                    <p className="text-slate-400 mt-2 max-w-md">
                        Utiliza el botón en la esquina superior izquierda para abrir el panel y elegir un empleado para ver su informe de evaluación 360°.
                    </p>
                </div>
            );
        }

        const { evaluatedPersonName, evaluationTitle, evaluationDate, qualitativeFeedback } = evaluationData;
        
        return (
            <div ref={reportContentRef} className="p-4 md:p-8">
                <header className="mb-8 text-center relative">
                    <h1 className="text-4xl font-bold text-sky-400">{evaluationTitle}</h1>
                    <div className="flex items-center justify-center flex-wrap gap-x-4 gap-y-1 mt-2 text-slate-400">
                        <div className="flex items-center space-x-1"><UserCircleIcon className="w-5 h-5" /><span>{evaluatedPersonName}</span></div>
                        <div className="flex items-center space-x-1"><CalendarDaysIcon className="w-5 h-5" /><span>{evaluationData?.evaluationDate ? new Date(evaluationData.evaluationDate).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' }) : 'Fecha no disponible'}</span></div>
                    </div>
                </header>

                <main className="space-y-8">
                    <MetricsPanel scores={metricsPanelScores} competenciesData={competenciesData} getTopCompetencies={getTopCompetencies} />

                    <AnimatedCard>
                        <h2 className="text-2xl font-semibold mb-4 text-sky-400 flex items-center">
                            Heatmap de Competencias
                            <InfoTooltip text="Visualización rápida de las puntuaciones por cada tipo de evaluador. Los colores indican el nivel de dominio: Rojo (bajo), Amarillo (medio), Azul (bueno), Verde (excelente)." />
                        </h2>
                        {heatmapData.length > 0 ? <HeatmapChart data={heatmapData} /> : <ChartSkeleton />}
                    </AnimatedCard>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        <AnimatedCard>
                            <h2 className="text-2xl font-semibold mb-4 text-sky-400 flex items-center">
                                Desempeño General (Vista Araña)
                                <InfoTooltip text="Comparativo de la autoevaluación contra la percepción de los demás evaluadores en todas las competencias." />
                            </h2>
                            <div className="h-96 md:h-[450px] w-full">{spiderChartData.length > 0 ? <CustomSpiderChart data={spiderChartData} /> : <ChartSkeleton />}</div>
                        </AnimatedCard>
                        <AnimatedCard>
                            <h2 className="text-2xl font-semibold mb-4 text-sky-400 flex items-center">
                                Análisis Comparativo por Evaluador
                                <InfoTooltip text="Permite ver la consistencia o discrepancia en las evaluaciones entre los diferentes grupos de evaluadores a través de las competencias." />
                            </h2>
                            <div className="h-96 md:h-[450px] w-full">{horizontalParallelChartData.length > 0 ? <VerticalParallelCoordinatesChart data={horizontalParallelChartData} /> : <ChartSkeleton />}</div>
                        </AnimatedCard>
                    </div>

                    <AnimatedCard>
                        <h2 className="text-2xl font-semibold mb-6 text-sky-400">Análisis Detallado por Competencia</h2>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="md:col-span-1 bg-slate-900/50 p-4 rounded-md max-h-[600px] overflow-y-auto">
                                <h3 className="text-lg font-medium mb-3 text-sky-300">Seleccionar Competencia:</h3>
                                <ul className="space-y-2">{competenciesData.map(comp => (<li key={comp.id}><button onClick={() => handleSelectCompetency(comp.id)} className={`w-full text-left px-3 py-2 rounded-md transition-all duration-150 ease-in-out ${selectedCompetencyId === comp.id ? 'bg-sky-500 text-white font-semibold shadow-md' : 'bg-slate-700 hover:bg-sky-600 hover:text-white'}`}>{comp.name}</button></li>))}</ul>
                            </div>
                            <div className="md:col-span-2 bg-slate-800/50 p-4 rounded-md">
                                {selectedCompetency ? (
                                    <div>
                                        <h3 className="text-xl font-semibold mb-1 text-sky-300">{selectedCompetency.name}</h3>
                                        <p className="text-sm text-slate-400 mb-4 italic">{selectedCompetency.description}</p>
                                        <div className="h-80 w-full mb-6"><CustomBarChart data={barChartDataForSelectedCompetency} /></div>
                                    </div>
                                ) : <div className="flex items-center justify-center h-full text-slate-400">Seleccione una competencia para ver los detalles.</div>}
                            </div>
                        </div>
                    </AnimatedCard>

                    <AnimatedCard>
                        <h2 className="text-2xl font-semibold mb-4 text-sky-400">Análisis Cualitativo (IA)</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <div>
                                <h3 className="text-lg font-medium text-slate-300 mb-3">Resumen por Puntuación</h3>
                                <div className="space-y-4">
                                    <div className="bg-green-500/10 p-4 rounded-lg border border-green-500/30">
                                        <h4 className="text-lg font-medium text-green-400 mb-2">Fortalezas Clave</h4>
                                        {qualitativeFeedback.strengths.length > 0 ? (<ul className="list-disc list-inside space-y-2 text-slate-300">{qualitativeFeedback.strengths.map((item, index) => <li key={`strength-${index}`}>{item}</li>)}</ul>) : <p className="text-slate-400 italic">Análisis de fortalezas no disponible.</p>}
                                    </div>
                                    <div className="bg-amber-500/10 p-4 rounded-lg border border-amber-500/30">
                                        <h4 className="text-lg font-medium text-amber-400 mb-2">Áreas de Oportunidad</h4>
                                        {qualitativeFeedback.areasForImprovement.length > 0 ? (<ul className="list-disc list-inside space-y-2 text-slate-300">{qualitativeFeedback.areasForImprovement.map((item, index) => <li key={`improve-${index}`}>{item}</li>)}</ul>) : <p className="text-slate-400 italic">Análisis de oportunidades no disponible.</p>}
                                    </div>
                                </div>
                            </div>
                             <div>
                                <h3 className="text-lg font-medium text-slate-300 mb-3">Temas Principales en Comentarios</h3>
                                <AnalyzedThemesDisplay themes={analyzedThemes} isLoading={isAnalyzingThemes} />
                            </div>
                        </div>
                    </AnimatedCard>

                    <AnimatedCard>
                        <h2 className="text-2xl font-semibold mb-4 text-sky-400">Diccionario de Competencias</h2>
                        <CompetencyAccordion competencies={competenciesData} />
                    </AnimatedCard>
                </main>

                <footer className="text-center mt-12 py-4 border-t border-slate-700">
                    <p className="text-sm text-slate-500">© {new Date().getFullYear()} Visor de Resultados 360°. Todos los derechos reservados.</p>
                </footer>
            </div>
        );
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 text-slate-100">
            <header className="sticky top-0 z-20 glass-card shadow-lg px-4 sm:px-8 py-3 flex items-center justify-between flex-wrap gap-4">
                <button
                    onClick={() => setIsEmployeePanelOpen(true)}
                    className="flex items-center space-x-2 bg-slate-700/50 hover:bg-slate-600/50 text-slate-200 font-medium py-2 px-4 rounded-lg transition duration-300 disabled:bg-slate-500 disabled:cursor-not-allowed text-sm"
                    aria-label="Seleccionar departamento y empleado"
                    disabled={isLoading && !employees.length}
                >
                    {currentEmployeeInfo ? (
                        <>
                           <span className="font-normal text-slate-400 hidden sm:inline">Departamento:</span>
                           <span className="font-bold">{currentEmployeeInfo.department || 'N/A'}</span>
                           <ChevronRightIcon />
                           <span className="font-normal text-slate-400 hidden sm:inline">Empleado:</span>
                           <span className="font-bold">{currentEmployeeInfo.fullName}</span>
                        </>
                    ) : (
                        <span>{isLoading ? "Cargando..." : "Seleccionar Empleado"}</span>
                    )}
                </button>

                <button
                    onClick={handleExport}
                    disabled={isExporting || isLoading || !!error || !evaluationData}
                    className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 px-4 rounded-lg transition duration-300 disabled:bg-slate-500 disabled:cursor-not-allowed"
                >
                    <DocumentArrowDownIcon className="w-5 h-5"/>
                    <span className="hidden sm:inline">{isExporting ? 'Exportando...' : 'Exportar a PDF'}</span>
                    <span className="sm:hidden">{isExporting ? '...' : 'PDF'}</span>
                </button>
            </header>

            <EmployeeSelector
                employees={employees}
                selectedEmployeeEmail={selectedEmployeeEmail}
                onSelect={handleEmployeeSelect}
                isOpen={isEmployeePanelOpen}
                onClose={() => setIsEmployeePanelOpen(false)}
            />

            {error && !isLoading && !evaluationData && <div className="p-4"><ErrorDisplay message={error} /></div>}

            <div className="relative">
                {isLoading && !evaluationData && (
                    <div className="absolute inset-0 bg-slate-900/70 flex justify-center items-center z-10">
                        <LoadingSpinner />
                    </div>
                )}
                {renderContent()}
            </div>
        </div>
    );
};

const App: FC = () => (
    <ErrorBoundary>
        <AppContent />
    </ErrorBoundary>
);

export default App;
