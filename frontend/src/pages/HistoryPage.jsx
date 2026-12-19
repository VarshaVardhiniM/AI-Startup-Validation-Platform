import { useState, useEffect } from 'react';
import { ideaService } from '../services/api';
import { 
  Search, 
  Filter, 
  ChevronRight,
  History as HistoryIcon,
  Trash2,
  Calendar,
  GitCompare,
  Edit3
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';

const HistoryPage = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [history, setHistory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [industryFilter, setIndustryFilter] = useState('ALL');
    const [deletingId, setDeletingId] = useState(null);
    const searchTerm = searchParams.get('q') || '';
    const setSearchTerm = (value) => {
        if (value) {
            setSearchParams({ q: value }, { replace: true });
        } else {
            setSearchParams({}, { replace: true });
        }
    };

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const response = await ideaService.getHistory();
                setHistory(response.data);
            } catch (err) {
                console.error("Error fetching history", err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, []);

    const handleDelete = async (idea) => {
        if (!window.confirm(`Delete "${idea.name}" and its validation report?`)) {
            return;
        }
        setDeletingId(idea.id);
        try {
            await ideaService.deleteIdea(idea.id);
            setHistory((prev) => prev.filter((item) => item.id !== idea.id));
        } catch (err) {
            console.error("Error deleting idea", err);
        } finally {
            setDeletingId(null);
        }
    };

    const industries = ['ALL', ...Array.from(new Set(history.map((item) => item.industry).filter(Boolean)))];

    const filteredHistory = history.filter((idea) => {
        const matchesSearch = idea.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            idea.industry.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesIndustry = industryFilter === 'ALL' || idea.industry === industryFilter;
        return matchesSearch && matchesIndustry;
    });

    if (loading) return (
        <div className="flex items-center justify-center min-h-[60vh]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
    );

    return (
        <div className="space-y-8 animate-fade-in">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Validation History</h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-1">Review and manage your analyzed startup concepts.</p>
                </div>
                
                <div className="flex flex-wrap gap-3">
                    {history.length >= 2 && (
                        <Link
                            to="/compare"
                            className="btn-secondary px-4 py-2.5 flex items-center gap-2 text-sm"
                        >
                            <GitCompare size={17} /> Compare
                        </Link>
                    )}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input 
                            type="text" 
                            placeholder="Search ideas..." 
                            className="pl-12 pr-4 py-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 dark:text-white rounded-xl focus:ring-2 focus:ring-primary/20 transition-all outline-none w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="relative flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl px-3">
                        <Filter size={18} className="text-slate-400 mr-2" />
                        <select
                            value={industryFilter}
                            onChange={(e) => setIndustryFilter(e.target.value)}
                            className="py-2.5 bg-transparent text-sm font-medium text-slate-700 dark:text-slate-200 outline-none"
                        >
                            {industries.map((ind) => (
                                <option key={ind} value={ind} className="dark:bg-slate-900">{ind === 'ALL' ? 'All Industries' : ind}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            <div className="grid gap-6">
                {filteredHistory.map((idea, index) => (
                    <motion.div 
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        key={idea.id} 
                        className="card p-6 flex flex-col md:flex-row items-start md:items-center justify-between group hover:border-primary/30"
                    >
                        <div className="flex items-center gap-6 w-full md:w-auto">
                            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex flex-col items-center justify-center text-slate-400 border border-slate-100 dark:border-slate-700 group-hover:bg-primary/5 group-hover:text-primary transition-colors">
                                <HistoryIcon size={24} />
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-bold text-slate-800 dark:text-white group-hover:text-primary dark:group-hover:text-indigo-400 transition-colors">{idea.name}</h3>
                                <div className="flex flex-wrap gap-4 mt-2">
                                    <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                                        <Calendar size={14} /> {new Date(idea.createdAt).toLocaleDateString()}
                                    </span>
                                    <span className="px-2.5 py-0.5 bg-primary/10 dark:bg-primary/20 text-primary dark:text-indigo-300 text-[10px] font-bold rounded-full uppercase tracking-wider">
                                        {idea.industry}
                                    </span>
                                    <span className="flex items-center gap-1.5 text-xs font-semibold text-success">
                                        <div className="w-1.5 h-1.5 bg-success rounded-full"></div> Validated
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 mt-6 md:mt-0 w-full md:w-auto">
                             <Link 
                                to={`/analysis/${idea.id}`} 
                                className="flex-1 md:flex-none px-5 py-2.5 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl font-bold hover:bg-primary hover:text-white transition-all text-center flex items-center justify-center gap-2"
                            >
                                View Report <ChevronRight size={18} />
                            </Link>
                            <button
                                type="button"
                                onClick={() => navigate('/submit', { state: { editIdea: idea } })}
                                title="Edit & Re-validate"
                                className="p-2.5 text-slate-400 hover:text-primary hover:bg-primary/5 dark:hover:bg-primary/15 rounded-xl transition-all cursor-pointer"
                            >
                                <Edit3 size={18} />
                            </button>
                            <button
                                type="button"
                                disabled={deletingId === idea.id}
                                onClick={() => handleDelete(idea)}
                                title="Delete idea"
                                className="p-2.5 text-slate-400 hover:text-error hover:bg-error/5 rounded-xl transition-all cursor-pointer disabled:opacity-40"
                            >
                                <Trash2 size={20} />
                            </button>
                        </div>
                    </motion.div>
                ))}

                {filteredHistory.length === 0 && (
                    <div className="card text-center py-20 bg-slate-50/50 dark:bg-slate-900/50 border-dashed border-2 border-slate-200 dark:border-slate-800">
                        <div className="w-20 h-20 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center text-slate-300 dark:text-slate-600 mx-auto mb-6 shadow-sm">
                            <HistoryIcon size={40} />
                        </div>
                        <h3 className="text-xl font-bold text-slate-700 dark:text-slate-200">No results found</h3>
                        <p className="text-slate-500 dark:text-slate-400 mt-2 max-w-xs mx-auto">We couldn&apos;t find any validation reports matching your search criteria.</p>
                        {(searchTerm || industryFilter !== 'ALL') && (
                            <button 
                                type="button"
                                onClick={() => { setSearchTerm(''); setIndustryFilter('ALL'); }}
                                className="mt-6 font-bold text-primary hover:underline"
                            >
                                Clear search filter
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default HistoryPage;
