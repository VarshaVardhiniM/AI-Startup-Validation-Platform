import { useState, useEffect } from 'react';
import { ideaService } from '../services/api';
import { 
  Plus, 
  Search, 
  Filter, 
  TrendingUp, 
  Award, 
  Clock, 
  FileCheck2,
  ExternalLink
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Link } from 'react-router-dom';

const CHART_COLORS = ['#4F46E5', '#7C3AED', '#06B6D4', '#10B981', '#F59E0B', '#EC4899'];

const StatCard = ({ title, value, icon, color }) => (
  <div className="card flex items-center justify-between">
    <div>
      <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{title}</p>
      <p className="text-3xl font-bold text-slate-800 dark:text-white">{value}</p>
    </div>
    <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg`}>
      {icon}
    </div>
  </div>
);

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({
    totalIdeas: 0,
    validatedCount: 0,
    inReviewCount: 0,
    avgScore: 0,
    topIndustry: 'N/A',
    industryDistribution: [],
  });
  const [loading, setLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [industryFilter, setIndustryFilter] = useState('ALL');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyRes, statsRes] = await Promise.all([
          ideaService.getHistory(),
          ideaService.getStats()
        ]);
        setHistory(historyRes.data);
        setStats(prev => ({ ...prev, ...statsRes.data }));
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const industries = ['ALL', ...Array.from(new Set(history.map(item => item.industry).filter(Boolean)))];

  const filteredHistory = history.filter((idea) => {
    const matchesSearch = !searchTerm.trim()
      || idea.name.toLowerCase().includes(searchTerm.toLowerCase())
      || idea.industry.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesIndustry = industryFilter === 'ALL' || idea.industry === industryFilter;
    return matchesSearch && matchesIndustry;
  });

  const chartData = (stats.industryDistribution || []).map((item, index) => ({
    name: item.name,
    count: Number(item.count) || 0,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-500 dark:text-slate-400">Welcome Back!</h2>
          <h1 className="text-3xl font-bold text-slate-800 dark:text-white">Your Innovation Hub</h1>
        </div>
        <Link to="/submit" className="btn-primary flex items-center gap-2">
          <Plus size={20} /> New Validation
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Ideas" value={stats.totalIdeas} icon={<TrendingUp size={24} />} color="bg-primary" />
        <StatCard title="Avg Score" value={stats.validatedCount > 0 ? `${stats.avgScore}%` : '—'} icon={<Award size={24} />} color="bg-secondary" />
        <StatCard title="In Review" value={stats.inReviewCount} icon={<Clock size={24} />} color="bg-accent" />
        <StatCard title="Validated" value={stats.validatedCount} icon={<FileCheck2 size={24} />} color="bg-success" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent History */}
        <div className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-bold">Recent Validations</h3>
            <div className="flex items-center gap-2">
              {showSearch && (
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Filter by name..."
                  className="px-3 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 dark:text-slate-100 rounded-lg outline-none focus:ring-2 focus:ring-primary/20"
                />
              )}
              <button
                type="button"
                onClick={() => setShowSearch((prev) => !prev)}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${showSearch ? 'bg-primary/10 text-primary' : 'hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-400'}`}
                title="Search validations"
              >
                <Search size={18} />
              </button>
              {industries.length > 1 && (
                <div className="relative flex items-center">
                  <Filter size={16} className="text-slate-400 mr-1" />
                  <select
                    value={industryFilter}
                    onChange={(e) => setIndustryFilter(e.target.value)}
                    className="text-xs font-semibold bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2.5 py-1.5 text-slate-600 dark:text-slate-200 outline-none"
                  >
                    {industries.map((ind) => (
                      <option key={ind} value={ind}>{ind === 'ALL' ? 'All Industries' : ind}</option>
                    ))}
                  </select>
                </div>
              )}
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-slate-800/70 text-slate-500 dark:text-slate-400 text-xs uppercase text-left">
                <tr>
                  <th className="px-6 py-4 font-semibold">Startup Name</th>
                  <th className="px-6 py-4 font-semibold">Industry</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredHistory.map((idea) => (
                  <tr key={idea.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800 dark:text-slate-100">{idea.name}</div>
                      <div className="text-xs text-slate-400">Submitted on {new Date(idea.createdAt).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-primary/10 dark:bg-primary/20 text-primary dark:text-indigo-300 text-xs font-bold rounded-full">{idea.industry}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-success text-sm font-medium">
                        <div className="w-2 h-2 bg-success rounded-full"></div> Validated
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Link to={`/analysis/${idea.id}`} className="text-primary dark:text-indigo-400 hover:text-primary-dark flex items-center gap-1 font-medium transition-colors">
                        View Report <ExternalLink size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
                {filteredHistory.length === 0 && !loading && (
                    <tr>
                        <td colSpan="4" className="px-6 py-10 text-center text-slate-500 dark:text-slate-400">
                            {history.length === 0
                              ? 'No ideas submitted yet. Start your first validation!'
                              : 'No validations match the current filter.'}
                        </td>
                    </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Industry Distribution Chart */}
        <div className="card">
          <h3 className="text-lg font-bold mb-8">Industry Focus</h3>
          <div className="h-64">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis allowDecimals={false} hide />
                  <Tooltip 
                      cursor={{fill: '#f8fafc'}}
                      contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'}}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={32}>
                      {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400 text-center px-4">
                Submit your first startup idea to visualize your industry distribution.
              </div>
            )}
          </div>
          <div className="mt-6 space-y-3">
             <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Platform insights</p>
             <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl">
                <span className="text-sm font-medium">Top Industry</span>
                <span className="text-xs bg-primary/10 dark:bg-primary/20 text-primary dark:text-indigo-300 px-2 py-1 rounded-md font-semibold">{stats.topIndustry || 'N/A'}</span>
             </div>
             <div className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800/70 rounded-xl">
                <span className="text-sm font-medium">Average Feasibility</span>
                <span className="text-xs bg-success/10 dark:bg-success/20 text-success px-2 py-1 rounded-md font-semibold">
                  {stats.validatedCount > 0 ? `${stats.avgScore}%` : 'No reports yet'}
                </span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
