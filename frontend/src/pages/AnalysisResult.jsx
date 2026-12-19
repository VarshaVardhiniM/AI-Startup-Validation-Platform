import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ideaService } from '../services/api';
import { 
  Download, 
  Share2, 
  Check,
  CheckCircle2, 
  TrendingUp,
  AlertTriangle,
  AlertCircle,
  Lightbulb,
  ShieldCheck,
  Search,
  Users,
  ChevronRight,
  Edit3,
  Presentation,
  DollarSign,
  Clock,
  Tag,
  X,
  RefreshCw,
  Copy,
  Loader2
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import jsPDF from 'jspdf';

const SWOTCard = ({ title, content, type, icon }) => {
    const colors = {
        strength: 'bg-success/10 border-success text-success-dark dark:text-emerald-300',
        weakness: 'bg-error/10 border-error text-error-dark dark:text-rose-300',
        opportunity: 'bg-primary/10 border-primary text-primary-dark dark:text-indigo-300',
        threat: 'bg-warning/10 border-warning text-warning-dark dark:text-amber-300'
    };
    return (
        <div className={`p-6 rounded-2xl border-2 ${colors[type]} transition-transform hover:scale-[1.02]`}>
            <div className="flex items-center gap-3 mb-4">
                <div className="p-2 rounded-lg bg-white/50 dark:bg-slate-900/50">{icon}</div>
                <h4 className="font-bold text-lg">{title}</h4>
            </div>
            <p className="text-sm leading-relaxed opacity-90">{content}</p>
        </div>
    );
};

const getScoreMeta = (score) => {
    if (score >= 75) {
        return {
            label: 'High Potential',
            description: 'This idea shows strong market alignment and manageable risk.',
            ringClass: 'text-success',
        };
    }
    if (score >= 50) {
        return {
            label: 'Moderate Potential',
            description: 'Promising foundation with clear areas to strengthen before scaling.',
            ringClass: 'text-primary',
        };
    }
    return {
        label: 'Needs Refinement',
        description: 'Consider addressing key market or differentiation risks before building.',
        ringClass: 'text-warning',
    };
};

const parseFinancialProjections = (raw) => {
    if (!raw) return [];
    try {
        const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
        if (!Array.isArray(parsed)) return [];
        return parsed.map((item, idx) => ({
            year: item.year || `Year ${idx + 1}`,
            revenue: Number(item.revenue) || 0,
            cost: Number(item.cost) || 0,
        }));
    } catch {
        return [];
    }
};

const AnalysisResult = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    // Pitch Deck modal state
    const [pitchModalOpen, setPitchModalOpen] = useState(false);
    const [pitchDeck, setPitchDeck] = useState(null);
    const [pitchLoading, setPitchLoading] = useState(false);
    const [pitchError, setPitchError] = useState('');
    const [deckCopied, setDeckCopied] = useState(false);

    const reportRef = useRef();

    useEffect(() => {
        const fetchAnalysis = async () => {
            try {
                const response = await ideaService.getAnalysis(id);
                setAnalysis(response.data);
            } catch (err) {
                console.error("Error fetching analysis", err);
            } finally {
                setLoading(false);
            }
        };
        fetchAnalysis();
    }, [id]);

    const downloadPDF = () => {
        if (!analysis) return;

        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = 16;
        const maxWidth = pageWidth - margin * 2;
        let y = 20;

        const ensureSpace = (needed = 12) => {
            if (y + needed > pageHeight - 16) {
                pdf.addPage();
                y = 20;
            }
        };

        const addSection = (heading, body) => {
            if (!body) return;
            ensureSpace(18);
            pdf.setFont('helvetica', 'bold');
            pdf.setFontSize(12);
            pdf.setTextColor(79, 70, 229);
            pdf.text(heading, margin, y);
            y += 6;

            pdf.setFont('helvetica', 'normal');
            pdf.setFontSize(10.5);
            pdf.setTextColor(51, 65, 85);
            const lines = pdf.splitTextToSize(String(body), maxWidth);
            for (const line of lines) {
                ensureSpace(6);
                pdf.text(line, margin, y);
                y += 5.5;
            }
            y += 5;
        };

        // Header banner
        pdf.setFillColor(15, 23, 42);
        pdf.rect(0, 0, pageWidth, 34, 'F');
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(18);
        pdf.setTextColor(255, 255, 255);
        pdf.text(`Idealyze Validation Report: ${analysis.idea.name}`, margin, 16);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(10);
        pdf.setTextColor(203, 213, 225);
        pdf.text(
            `Industry: ${analysis.idea.industry}  |  Feasibility Score: ${analysis.overallScore}%  |  Date: ${new Date(analysis.createdAt).toLocaleDateString()}`,
            margin,
            25
        );

        y = 44;
        addSection('Executive Summary', analysis.summary);
        addSection(
            '5-Dimension Breakdown',
            `Market Demand: ${analysis.marketFitScore ?? analysis.overallScore}%  |  Feasibility: ${analysis.feasibilityScore ?? analysis.overallScore}%  |  Revenue Potential: ${analysis.monetizationScore ?? analysis.overallScore}%  |  Competition Edge: ${analysis.competitionEdgeScore ?? analysis.overallScore}%  |  Scalability: ${analysis.scalabilityScore ?? analysis.overallScore}%`
        );
        addSection('Target Audience & Revenue Model', `Audience: ${analysis.idea.targetAudience}\nRevenue Model: ${analysis.idea.revenueModel}`);
        addSection('SWOT - Strengths', analysis.strengths);
        addSection('SWOT - Weaknesses', analysis.weaknesses);
        addSection('SWOT - Opportunities', analysis.opportunities);
        addSection('SWOT - Threats', analysis.threats);
        addSection('Market Demand', analysis.marketDemand);
        addSection('Competitor Analysis', analysis.competitorAnalysis);
        if (analysis.mvpEstimatedCost || analysis.breakEvenTimeline || analysis.pricingStrategy) {
            addSection(
                'Financial & Cost Projections',
                `MVP Cost: ${analysis.mvpEstimatedCost || 'N/A'}\nBreak-Even Timeline: ${analysis.breakEvenTimeline || 'N/A'}\nPricing Strategy: ${analysis.pricingStrategy || 'N/A'}`
            );
        }
        addSection('Improvement Suggestions', analysis.recommendations);

        const safeName = (analysis.idea.name || 'Report').replace(/[^a-z0-9-_]/gi, '_');
        pdf.save(`Idealyze-Validation-${safeName}.pdf`);
    };

    const handleShare = async () => {
        const shareUrl = window.location.href;
        try {
            if (navigator.share) {
                await navigator.share({
                    title: `Idealyze Report — ${analysis.idea.name}`,
                    text: `${analysis.idea.name} scored ${analysis.overallScore}% feasibility on Idealyze.`,
                    url: shareUrl,
                });
                return;
            }
        } catch {
            // Fall back to clipboard
        }
        try {
            await navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy link', err);
        }
    };

    const handleOpenPitchDeck = async (refresh = false) => {
        setPitchModalOpen(true);
        if (pitchDeck && !refresh) return;

        setPitchLoading(true);
        setPitchError('');
        try {
            const response = await ideaService.generatePitchDeck(id, refresh);
            setPitchDeck(response.data);
        } catch (err) {
            setPitchError(
                typeof err.response?.data === 'string'
                    ? err.response.data
                    : 'Failed to generate pitch deck outline. Please try again.'
            );
        } finally {
            setPitchLoading(false);
        }
    };

    const handleCopyDeck = async () => {
        if (!pitchDeck?.slides) return;
        const markdown = pitchDeck.slides
            .map((s) => `## Slide ${s.slideNumber}: ${s.title}\n**${s.headline}**\n${(s.bullets || []).map((b) => `- ${b}`).join('\n')}`)
            .join('\n\n');
        await navigator.clipboard.writeText(`# ${analysis.idea.name} — Investor Pitch Deck Outline\n\n${markdown}`);
        setDeckCopied(true);
        setTimeout(() => setDeckCopied(false), 2000);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    if (!analysis) return (
        <div className="card text-center py-16">
            <h2 className="text-xl font-bold text-slate-800">Analysis Report Unavailable</h2>
            <p className="text-slate-500 mt-2">Could not load the analysis for this idea. Please try again or submit a new idea.</p>
        </div>
    );

    const scoreMeta = getScoreMeta(analysis.overallScore);
    const radarData = [
        { dimension: 'Market Demand', score: analysis.marketFitScore ?? analysis.overallScore },
        { dimension: 'Feasibility', score: analysis.feasibilityScore ?? analysis.overallScore },
        { dimension: 'Revenue Potential', score: analysis.monetizationScore ?? analysis.overallScore },
        { dimension: 'Competition Edge', score: analysis.competitionEdgeScore ?? analysis.overallScore },
        { dimension: 'Scalability', score: analysis.scalabilityScore ?? analysis.overallScore },
    ];
    const projections = parseFinancialProjections(analysis.financialProjections);
    const hasFinancials = Boolean(analysis.mvpEstimatedCost || analysis.breakEvenTimeline || analysis.pricingStrategy || projections.length > 0);

    return (
        <div className="space-y-8 animate-fade-in" ref={reportRef}>
            {/* Header / Summary */}
            <div className="flex flex-col lg:flex-row gap-8 items-start">
                <div className="flex-1 card bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0 w-full">
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-6">
                        <div>
                            <span className="px-3 py-1 bg-white/10 text-white text-xs font-bold rounded-full mb-4 inline-block uppercase tracking-widest">Analysis Report</span>
                            <h1 className="text-4xl font-bold">{analysis.idea.name}</h1>
                            <p className="text-slate-400 mt-2">Validated on {new Date(analysis.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={() => navigate('/submit', { state: { editIdea: analysis.idea } })}
                                className="px-3.5 py-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold"
                                title="Edit idea and re-validate"
                            >
                                <Edit3 size={16} /> Edit &amp; Re-validate
                            </button>
                            <button
                                type="button"
                                onClick={() => handleOpenPitchDeck(false)}
                                className="px-3.5 py-2.5 bg-secondary hover:bg-secondary-dark rounded-xl transition-all cursor-pointer flex items-center gap-2 text-xs font-semibold"
                                title="Generate 7-slide pitch deck outline"
                            >
                                <Presentation size={16} /> Pitch Deck
                            </button>
                            <button type="button" onClick={downloadPDF} className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all cursor-pointer" title="Download PDF">
                                <Download size={18} />
                            </button>
                            <button type="button" onClick={handleShare} className="p-2.5 bg-white/10 hover:bg-white/20 rounded-xl transition-all cursor-pointer flex items-center gap-1.5" title="Copy report link">
                                {copied ? <Check size={18} className="text-success" /> : <Share2 size={18} />}
                                {copied && <span className="text-xs font-semibold">Copied</span>}
                            </button>
                        </div>
                    </div>
                    <p className="text-lg text-slate-300 leading-relaxed mb-8">
                        {analysis.summary}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-white/10 pt-8">
                        <div>
                            <p className="text-slate-400 text-xs font-bold uppercase mb-1">Industry</p>
                            <p className="font-semibold">{analysis.idea.industry}</p>
                        </div>
                        <div>
                            <p className="text-slate-400 text-xs font-bold uppercase mb-1">Revenue Model</p>
                            <p className="font-semibold">{analysis.idea.revenueModel}</p>
                        </div>
                        <div>
                            <p className="text-slate-400 text-xs font-bold uppercase mb-1">Audience</p>
                            <p className="font-semibold">{analysis.idea.targetAudience}</p>
                        </div>
                    </div>
                </div>

                <div className="w-full lg:w-80 card flex flex-col items-center justify-center py-10">
                    <div className="relative mb-6">
                        <svg className="w-48 h-48 transform -rotate-90">
                            <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100 dark:text-slate-800" />
                            <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={552.92} strokeDashoffset={552.92 - (552.92 * analysis.overallScore) / 100} className={scoreMeta.ringClass} strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-5xl font-black text-slate-800 dark:text-white">{analysis.overallScore}%</span>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Feasibility</span>
                        </div>
                    </div>
                    <div className="text-center px-6">
                        <h4 className="font-bold text-lg mb-2 text-slate-800 dark:text-white">{scoreMeta.label}</h4>
                        <p className="text-slate-500 dark:text-slate-400 text-sm">{scoreMeta.description}</p>
                    </div>
                </div>
            </div>

            {/* 5-Axis Score Breakdown Radar Chart */}
            <div className="card">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-6">
                    <div>
                        <h3 className="text-xl font-bold text-slate-800 dark:text-white">5-Dimension Viability Breakdown</h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400">Multi-angle profile across market demand, feasibility, revenue potential, competition edge, and scalability.</p>
                    </div>
                </div>
                <div className="grid lg:grid-cols-5 gap-6 items-center">
                    <div className="lg:col-span-3 h-72">
                        <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="78%" data={radarData}>
                                <PolarGrid stroke="#e2e8f0" />
                                <PolarAngleAxis dataKey="dimension" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} />
                                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                                <Radar name={analysis.idea.name} dataKey="score" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.28} strokeWidth={2} />
                                <Tooltip />
                            </RadarChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="lg:col-span-2 space-y-3">
                        {radarData.map((item) => (
                            <div key={item.dimension} className="space-y-1">
                                <div className="flex justify-between text-sm font-semibold">
                                    <span className="text-slate-700 dark:text-slate-300">{item.dimension}</span>
                                    <span className="text-primary dark:text-indigo-400">{item.score}%</span>
                                </div>
                                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-primary to-secondary rounded-full" style={{ width: `${item.score}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* SWOT Section */}
            <div>
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-800 dark:text-white">
                    <ShieldCheck className="text-primary" /> SWOT Analysis
                </h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <SWOTCard title="Strengths" content={analysis.strengths} type="strength" icon={<TrendingUp size={20} />} />
                    <SWOTCard title="Weaknesses" content={analysis.weaknesses} type="weakness" icon={<AlertTriangle size={20} />} />
                    <SWOTCard title="Opportunities" content={analysis.opportunities} type="opportunity" icon={<Lightbulb size={20} />} />
                    <SWOTCard title="Threats" content={analysis.threats} type="threat" icon={<AlertCircle size={20} />} />
                </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-8">
                {/* Market Analysis */}
                <div className="card">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800 dark:text-white">
                         <Search className="text-secondary" /> Market Demand
                    </h3>
                    <div className="space-y-6">
                        <p className="text-slate-600 dark:text-slate-300 leading-relaxed italic border-l-4 border-secondary/20 pl-4">
                            Market demand assessment for {analysis.idea.industry} targeting {analysis.idea.targetAudience}.
                        </p>
                        <div className="p-5 bg-slate-50 dark:bg-slate-800/70 rounded-2xl">
                             <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                                {analysis.marketDemand}
                             </p>
                        </div>
                    </div>
                </div>

                {/* Competition */}
                <div className="card">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2 text-slate-800 dark:text-white">
                        <Users className="text-accent" /> Competitor Analysis
                    </h3>
                    <div className="p-5 bg-slate-50 dark:bg-slate-800/70 rounded-2xl">
                         <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {analysis.competitorAnalysis}
                         </p>
                    </div>
                    <div className="mt-6 flex items-center gap-2 text-primary dark:text-indigo-300 font-bold text-sm bg-primary/5 dark:bg-primary/15 p-4 rounded-xl">
                        <CheckCircle2 size={18} />
                        Revenue Strategy: {analysis.idea.revenueModel}
                    </div>
                </div>
            </div>

            {/* Financial & Cost Projections */}
            {hasFinancials && (
                <div className="card">
                    <h3 className="text-2xl font-bold mb-6 flex items-center gap-3 text-slate-800 dark:text-white">
                        <DollarSign className="text-success" /> Financial &amp; Cost Projections
                    </h3>
                    <div className="grid md:grid-cols-3 gap-6 mb-8">
                        <div className="p-5 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                                <DollarSign size={14} className="text-primary" /> Estimated MVP Cost
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                                {analysis.mvpEstimatedCost || 'Re-validate this idea to generate MVP cost estimates.'}
                            </p>
                        </div>
                        <div className="p-5 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                                <Clock size={14} className="text-secondary" /> Break-Even Timeline
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                                {analysis.breakEvenTimeline || 'Re-validate this idea to estimate break-even timeline.'}
                            </p>
                        </div>
                        <div className="p-5 bg-slate-50 dark:bg-slate-800/70 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
                                <Tag size={14} className="text-accent" /> Suggested Pricing
                            </div>
                            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                                {analysis.pricingStrategy || 'Re-validate this idea for pricing tier recommendations.'}
                            </p>
                        </div>
                    </div>

                    {projections.length > 0 && (
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">3-Year Revenue vs. Operating Cost Projection (USD)</p>
                            <div className="h-64">
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={projections}>
                                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                        <XAxis dataKey="year" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                        <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} tickFormatter={(v) => `$${Math.round(v / 1000)}k`} />
                                        <Tooltip formatter={(val) => `$${Number(val).toLocaleString()}`} />
                                        <Legend />
                                        <Bar dataKey="revenue" name="Projected Revenue" fill="#10B981" radius={[6, 6, 0, 0]} barSize={36} />
                                        <Bar dataKey="cost" name="Projected Cost" fill="#4F46E5" radius={[6, 6, 0, 0]} barSize={36} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )}
                </div>
            )}

             {/* Recommendations */}
             <div className="card bg-primary text-white border-none shadow-xl shadow-primary/20">
                <div className="flex flex-col md:flex-row items-center gap-8">
                    <div className="p-6 bg-white/10 rounded-3xl">
                        <Lightbulb size={48} className="text-accent" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold mb-3">Improvement Suggestions</h3>
                        <p className="text-primary-light text-lg mb-6 leading-relaxed opacity-90">
                           {analysis.recommendations}
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <button
                                type="button"
                                onClick={() => navigate('/mentor', {
                                    state: {
                                        ideaId: analysis.idea.id,
                                        prefillPrompt: `I validated my startup idea "${analysis.idea.name}" (${analysis.idea.industry}, score ${analysis.overallScore}%). Based on these recommendations: ${analysis.recommendations} — what concrete next steps should I take?`
                                    }
                                })}
                                className="px-6 py-2 bg-white text-primary rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center gap-2 cursor-pointer"
                            >
                                Talk to Mentor <ChevronRight size={20} />
                            </button>
                            <button
                                type="button"
                                onClick={() => handleOpenPitchDeck(false)}
                                className="px-6 py-2 bg-white/15 text-white rounded-xl font-bold hover:bg-white/25 transition-all flex items-center gap-2 cursor-pointer"
                            >
                                <Presentation size={18} /> View 7-Slide Pitch Deck
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Pitch Deck Modal */}
            {pitchModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 dark:border dark:border-slate-800 rounded-3xl shadow-2xl max-w-4xl w-full max-h-[88vh] flex flex-col overflow-hidden">
                        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-secondary/10 text-secondary flex items-center justify-center">
                                    <Presentation size={20} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-bold text-slate-800 dark:text-white">{analysis.idea.name} — Pitch Deck Outline</h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">AI-generated 7-slide investor presentation structure</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                {pitchDeck?.slides && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={handleCopyDeck}
                                            className="px-3 py-2 text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl flex items-center gap-1.5 cursor-pointer"
                                        >
                                            {deckCopied ? <Check size={14} className="text-success" /> : <Copy size={14} />}
                                            {deckCopied ? 'Copied Markdown' : 'Copy Outline'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleOpenPitchDeck(true)}
                                            disabled={pitchLoading}
                                            className="px-3 py-2 text-xs font-semibold bg-primary/10 dark:bg-primary/20 hover:bg-primary/20 text-primary dark:text-indigo-300 rounded-xl flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                                        >
                                            <RefreshCw size={14} className={pitchLoading ? 'animate-spin' : ''} /> Regenerate
                                        </button>
                                    </>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setPitchModalOpen(false)}
                                    className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                                >
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        <div className="p-6 overflow-y-auto space-y-4">
                            {pitchLoading && (
                                <div className="py-16 flex flex-col items-center justify-center text-center gap-4">
                                    <Loader2 size={40} className="text-secondary animate-spin" />
                                    <p className="text-slate-600 dark:text-slate-300 font-medium">Crafting your 7-slide investor pitch deck...</p>
                                </div>
                            )}

                            {pitchError && !pitchLoading && (
                                <div className="p-4 bg-error/10 text-error rounded-xl text-sm flex items-center gap-2">
                                    <AlertCircle size={18} /> {pitchError}
                                </div>
                            )}

                            {!pitchLoading && pitchDeck?.slides?.map((slide) => (
                                <div key={slide.slideNumber} className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="px-2.5 py-1 bg-primary text-white text-xs font-bold rounded-lg">
                                            Slide {slide.slideNumber}
                                        </span>
                                        <h4 className="font-bold text-lg text-slate-800 dark:text-white">{slide.title}</h4>
                                    </div>
                                    <p className="text-sm font-semibold text-secondary dark:text-purple-300 mb-3">{slide.headline}</p>
                                    <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300 list-disc pl-5">
                                        {(slide.bullets || []).map((bullet, idx) => (
                                            <li key={idx}>{bullet}</li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AnalysisResult;
