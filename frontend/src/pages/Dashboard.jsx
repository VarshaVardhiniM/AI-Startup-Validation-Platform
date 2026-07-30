import React, { useState, useEffect } from 'react';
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
import { motion } from 'framer-motion';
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

const Dashboard = () => {
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ totalIdeas: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [historyRes, statsRes] = await Promise.all([
          ideaService.getHistory(),
          ideaService.getStats()
        ]);
        setHistory(historyRes.data);
        setStats(statsRes.data);
      } catch (err) {
        console.error("Error fetching dashboard data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const chartData = [
    { name: 'FinTech', count: 4, color: '#4F46E5' },
    { name: 'E-comm', count: 7, color: '#7C3AED' },
    { name: 'SaaS', count: 12, color: '#06B6D4' },
    { name: 'Health', count: 5, color: '#10B981' },
    { name: 'AI/ML', count: 9, color: '#F59E0B' },
  ];

  const StatCard = ({ title, value, icon, color }) => (
    <div className="card flex items-center justify-between">
      <div>
        <p className="text-slate-500 text-sm font-medium mb-1">{title}</p>
        <p className="text-3xl font-bold text-slate-800">{value}</p>
      </div>
      <div className={`w-14 h-14 rounded-2xl ${color} flex items-center justify-center text-white shadow-lg`}>
        {icon}
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-500">Welcome Back!</h2>
          <h1 className="text-3xl font-bold text-slate-800">Your Innovation Hub</h1>
        </div>
        <Link to="/submit" className="btn-primary flex items-center gap-2">
          <Plus size={20} /> New Validation
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Ideas" value={stats.totalIdeas} icon={<TrendingUp size={24} />} color="bg-primary" />
        <StatCard title="Avg Score" value="78%" icon={<Award size={24} />} color="bg-secondary" />
        <StatCard title="In Review" value="2" icon={<Clock size={24} />} color="bg-accent" />
        <StatCard title="Validated" value={stats.totalIdeas} icon={<FileCheck2 size={24} />} color="bg-success" />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Recent History */}
        <div className="lg:col-span-2 card p-0 overflow-hidden">
          <div className="p-6 border-b flex items-center justify-between">
            <h3 className="text-lg font-bold">Recent Validations</h3>
            <div className="flex gap-2">
              <button className="p-2 hover:bg-slate-50 rounded-lg"><Search size={18} className="text-slate-400" /></button>
              <button className="p-2 hover:bg-slate-50 rounded-lg"><Filter size={18} className="text-slate-400" /></button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 text-slate-500 text-xs uppercase text-left">
                <tr>
                  <th className="px-6 py-4 font-semibold">Startup Name</th>
                  <th className="px-6 py-4 font-semibold">Industry</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((idea) => (
                  <tr key={idea.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-800">{idea.name}</div>
                      <div className="text-xs text-slate-400">Submitted on {new Date(idea.createdAt).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-bold rounded-full">{idea.industry}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-success text-sm font-medium">
                        <div className="w-2 h-2 bg-success rounded-full"></div> Validated
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <Link to={`/analysis/${idea.id}`} className="text-primary hover:text-primary-dark flex items-center gap-1 font-medium transition-colors">
                        View Report <ExternalLink size={14} />
                      </Link>
                    </td>
                  </tr>
                ))}
                {history.length === 0 && !loading && (
                    <tr>
                        <td colSpan="4" className="px-6 py-10 text-center text-slate-500">
                            No ideas submitted yet. Start your first validation!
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
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <YAxis hide />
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
          </div>
          <div className="mt-6 space-y-3">
             <p className="text-xs text-slate-400 font-medium uppercase tracking-wider mb-2">Platform insights</p>
             <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium">Market Trends</span>
                <span className="text-xs bg-success/10 text-success px-2 py-1 rounded-md">+12% AI</span>
             </div>
             <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl">
                <span className="text-sm font-medium">Investor Activity</span>
                <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-md">High / SaaS</span>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
