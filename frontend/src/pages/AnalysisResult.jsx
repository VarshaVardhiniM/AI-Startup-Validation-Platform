import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { ideaService } from '../services/api';
import { 
  Download, 
  Share2, 
  CheckCircle2, 
  HelpCircle,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  ShieldCheck,
  Search,
  ChevronRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

const AnalysisResult = () => {
    const { id } = useParams();
    const [analysis, setAnalysis] = useState(null);
    const [loading, setLoading] = useState(true);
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

    const downloadPDF = async () => {
        const element = reportRef.current;
        const canvas = await html2canvas(element, { scale: 2 });
        const data = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgProperties = pdf.getImageProperties(data);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProperties.height * pdfWidth) / imgProperties.width;
        
        pdf.addImage(data, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`Startup-Validation-${analysis.idea.name}.pdf`);
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    const SWOTCard = ({ title, content, type, icon }) => {
        const colors = {
            strength: 'bg-success/10 border-success text-success-dark',
            weakness: 'bg-error/10 border-error text-error-dark',
            opportunity: 'bg-primary/10 border-primary text-primary-dark',
            threat: 'bg-warning/10 border-warning text-warning-dark'
        };
        return (
            <div className={`p-6 rounded-2xl border-2 ${colors[type]} transition-transform hover:scale-[1.02]`}>
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 rounded-lg bg-white/50">{icon}</div>
                    <h4 className="font-bold text-lg">{title}</h4>
                </div>
                <p className="text-sm leading-relaxed opacity-90">{content}</p>
            </div>
        );
    };

    return (
        <div className="space-y-8 animate-fade-in" ref={reportRef}>
            {/* Header / Summary */}
            <div className="flex flex-col md:flex-row gap-8 items-start">
                <div className="flex-1 card bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
                    <div className="flex justify-between items-start mb-6">
                        <div>
                            <span className="px-3 py-1 bg-white/10 text-white text-xs font-bold rounded-full mb-4 inline-block uppercase tracking-widest">Analysis Report</span>
                            <h1 className="text-4xl font-bold">{analysis.idea.name}</h1>
                            <p className="text-slate-400 mt-2">Validated on {new Date(analysis.createdAt).toLocaleDateString()}</p>
                        </div>
                        <div className="flex gap-2">
                             <button onClick={downloadPDF} className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all" title="Download PDF">
                                <Download size={20} />
                            </button>
                            <button className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all">
                                <Share2 size={20} />
                            </button>
                        </div>
                    </div>
                    <p className="text-lg text-slate-300 leading-relaxed mb-8">
                        {analysis.summary}
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 border-t border-white/10 pt-8">
                        <div>
                            <p className="text-slate-500 text-xs font-bold uppercase mb-1">Industry</p>
                            <p className="font-semibold">{analysis.idea.industry}</p>
                        </div>
                        <div>
                            <p className="text-slate-500 text-xs font-bold uppercase mb-1">Revenue Model</p>
                            <p className="font-semibold">{analysis.idea.revenueModel}</p>
                        </div>
                         <div>
                            <p className="text-slate-500 text-xs font-bold uppercase mb-1">Audience</p>
                            <p className="font-semibold">{analysis.idea.targetAudience}</p>
                        </div>
                    </div>
                </div>

                <div className="w-full md:w-80 card flex flex-col items-center justify-center py-10">
                    <div className="relative mb-6">
                        <svg className="w-48 h-48 transform -rotate-90">
                            <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" className="text-slate-100" />
                            <circle cx="96" cy="96" r="88" stroke="currentColor" strokeWidth="12" fill="transparent" strokeDasharray={552.92} strokeDashoffset={552.92 - (552.92 * analysis.overallScore) / 100} className="text-primary" strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className="text-5xl font-black text-slate-800">{analysis.overallScore}%</span>
                            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Feasibility</span>
                        </div>
                    </div>
                    <div className="text-center px-6">
                        <h4 className="font-bold text-lg mb-2">High Potential</h4>
                        <p className="text-slate-500 text-sm">This idea shows strong market alignment and manageable risk.</p>
                    </div>
                </div>
            </div>

            {/* SWOT Section */}
            <div>
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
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
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                         <Search className="text-secondary" /> Market Demand
                    </h3>
                    <div className="space-y-6">
                        <p className="text-slate-600 leading-relaxed italic border-l-4 border-secondary/20 pl-4">
                            "The market for {analysis.idea.industry} is currently seeing a surge in demand due to digitisation and rising user expectations."
                        </p>
                        <div className="p-5 bg-slate-50 rounded-2xl">
                             <p className="text-sm text-slate-700 leading-relaxed font-medium">
                                {analysis.marketDemand}
                             </p>
                        </div>
                    </div>
                </div>

                {/* Competition */}
                <div className="card">
                    <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
                        <Users className="text-accent" /> Competitor Analysis
                    </h3>
                    <div className="p-5 bg-slate-50 rounded-2xl">
                         <p className="text-sm text-slate-700 leading-relaxed">
                            {analysis.competitorAnalysis}
                         </p>
                    </div>
                    <div className="mt-6 flex items-center gap-2 text-primary font-bold text-sm bg-primary/5 p-4 rounded-xl">
                        <CheckCircle2 size={18} />
                        Recommendation: Focus on hyper-personalization to differentiate.
                    </div>
                </div>
            </div>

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
                        <div className="flex gap-4">
                            <button className="px-6 py-2 bg-white text-primary rounded-xl font-bold hover:bg-slate-50 transition-all flex items-center gap-2">
                                Talk to Mentor <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AnalysisResult;
