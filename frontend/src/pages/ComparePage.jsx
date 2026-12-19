import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ideaService } from '../services/api';
import { GitCompare, ArrowRight, Award, DollarSign, Clock } from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Legend,
  Tooltip
} from 'recharts';

const ComparePage = () => {
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leftId, setLeftId] = useState('');
  const [rightId, setRightId] = useState('');

  useEffect(() => {
    const fetchAnalyses = async () => {
      try {
        const res = await ideaService.getAllAnalyses();
        const data = res.data || [];
        setAnalyses(data);
        if (data.length >= 1) setLeftId(String(data[0].idea.id));
        if (data.length >= 2) setRightId(String(data[1].idea.id));
      } catch (err) {
        console.error('Error loading analyses for comparison', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnalyses();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (analyses.length < 2) {
    return (
      <div className="card text-center py-16 max-w-2xl mx-auto">
        <div className="w-16 h-16 bg-primary/10 text-primary rounded-2xl flex items-center justify-center mx-auto mb-5">
          <GitCompare size={32} />
        </div>
        <h2 className="text-2xl font-bold text-slate-800">Compare Startup Ideas</h2>
        <p className="text-slate-500 mt-2 mb-6">
          You need at least 2 validated ideas to compare them side by side (currently {analyses.length}).
        </p>
        <Link to="/submit" className="btn-primary inline-flex items-center gap-2">
          Validate Another Idea <ArrowRight size={18} />
        </Link>
      </div>
    );
  }

  const left = analyses.find((a) => String(a.idea.id) === leftId) || analyses[0];
  const right = analyses.find((a) => String(a.idea.id) === rightId) || analyses[1];

  const radarData = [
    { dimension: 'Market Demand', A: left.marketFitScore ?? left.overallScore, B: right.marketFitScore ?? right.overallScore },
    { dimension: 'Feasibility', A: left.feasibilityScore ?? left.overallScore, B: right.feasibilityScore ?? right.overallScore },
    { dimension: 'Revenue Potential', A: left.monetizationScore ?? left.overallScore, B: right.monetizationScore ?? right.overallScore },
    { dimension: 'Competition Edge', A: left.competitionEdgeScore ?? left.overallScore, B: right.competitionEdgeScore ?? right.overallScore },
    { dimension: 'Scalability', A: left.scalabilityScore ?? left.overallScore, B: right.scalabilityScore ?? right.overallScore },
  ];

  const rows = [
    { label: 'Overall Score', leftVal: `${left.overallScore}%`, rightVal: `${right.overallScore}%`, icon: <Award size={15} className="text-primary" /> },
    { label: 'Industry', leftVal: left.idea.industry, rightVal: right.idea.industry },
    { label: 'Target Audience', leftVal: left.idea.targetAudience, rightVal: right.idea.targetAudience },
    { label: 'Revenue Model', leftVal: left.idea.revenueModel, rightVal: right.idea.revenueModel },
    { label: 'MVP Cost Estimate', leftVal: left.mvpEstimatedCost || 'N/A', rightVal: right.mvpEstimatedCost || 'N/A', icon: <DollarSign size={15} className="text-success" /> },
    { label: 'Break-Even Timeline', leftVal: left.breakEvenTimeline || 'N/A', rightVal: right.breakEvenTimeline || 'N/A', icon: <Clock size={15} className="text-secondary" /> },
    { label: 'Strengths', leftVal: left.strengths, rightVal: right.strengths },
    { label: 'Weaknesses', leftVal: left.weaknesses, rightVal: right.weaknesses },
    { label: 'Opportunities', leftVal: left.opportunities, rightVal: right.opportunities },
    { label: 'Threats', leftVal: left.threats, rightVal: right.threats },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Compare Startup Ideas</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Compare two validated concepts across scores, SWOT, and costs.</p>
        </div>
      </div>

      {/* Idea Selectors */}
      <div className="grid md:grid-cols-2 gap-6">
        <div className="card border-t-4 border-t-primary">
          <label className="block text-xs font-bold uppercase tracking-wider text-primary dark:text-indigo-400 mb-2">Idea A</label>
          <select
            value={leftId}
            onChange={(e) => setLeftId(e.target.value)}
            className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-white outline-none"
          >
            {analyses.map((a) => (
              <option key={a.idea.id} value={a.idea.id}>
                {a.idea.name} ({a.idea.industry} — {a.overallScore}%)
              </option>
            ))}
          </select>
        </div>

        <div className="card border-t-4 border-t-secondary">
          <label className="block text-xs font-bold uppercase tracking-wider text-secondary dark:text-purple-400 mb-2">Idea B</label>
          <select
            value={rightId}
            onChange={(e) => setRightId(e.target.value)}
            className="w-full p-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-semibold text-slate-800 dark:text-white outline-none"
          >
            {analyses.map((a) => (
              <option key={a.idea.id} value={a.idea.id}>
                {a.idea.name} ({a.idea.industry} — {a.overallScore}%)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Radar Overlay */}
      <div className="card">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">5-Dimension Score Overlay</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="78%" data={radarData}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="dimension" tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} />
              <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
              <Radar name={left.idea.name} dataKey="A" stroke="#4F46E5" fill="#4F46E5" fillOpacity={0.25} strokeWidth={2} />
              <Radar name={right.idea.name} dataKey="B" stroke="#7C3AED" fill="#7C3AED" fillOpacity={0.25} strokeWidth={2} />
              <Legend />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Comparison Matrix */}
      <div className="card p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-600 dark:text-slate-300 text-xs uppercase text-left">
              <tr>
                <th className="px-6 py-4 font-bold w-48">Dimension</th>
                <th className="px-6 py-4 font-bold text-primary dark:text-indigo-400">{left.idea.name}</th>
                <th className="px-6 py-4 font-bold text-secondary dark:text-purple-400">{right.idea.name}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {rows.map((row) => (
                <tr key={row.label} className="align-top hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                  <td className="px-6 py-4 font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-2">
                    {row.icon} {row.label}
                  </td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300 leading-relaxed">{row.leftVal}</td>
                  <td className="px-6 py-4 text-slate-600 dark:text-slate-300 leading-relaxed">{row.rightVal}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ComparePage;
