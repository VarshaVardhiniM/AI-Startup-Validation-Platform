import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ideaService } from '../services/api';
import { 
  CheckCircle2, 
  ChevronRight, 
  ChevronLeft, 
  Rocket, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const SubmitIdea = () => {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    industry: '',
    targetAudience: '',
    revenueModel: '',
    problemStatement: '',
    solutionDescription: '',
    detailedDescription: '',
  });

  const nextStep = () => setStep(step + 1);
  const prevStep = () => setStep(step - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const response = await ideaService.submit(formData);
      navigate(`/analysis/${response.data.idea.id}`);
    } catch (err) {
      setError(err.response?.data || 'Failed to analyze idea. Please check your data.');
      setLoading(false);
    }
  };

  const steps = [
    { title: 'Basics', desc: 'Identify your startup' },
    { title: 'Market', desc: 'Who & How' },
    { title: 'Solution', desc: 'Product details' },
  ];

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Startup Name</label>
              <input 
                className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder="e.g. EcoShip, Finly, HealthSync"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Industry</label>
              <select 
                className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium appearance-none"
                value={formData.industry}
                onChange={(e) => setFormData({...formData, industry: e.target.value})}
              >
                <option value="">Select Industry</option>
                <option value="FinTech">FinTech</option>
                <option value="HealthTech">HealthTech</option>
                <option value="SaaS">SaaS</option>
                <option value="EdTech">EdTech</option>
                <option value="E-commerce">E-commerce</option>
                <option value="AI/ML">AI / Machine Learning</option>
              </select>
            </div>
          </motion.div>
        );
      case 2:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Target Audience</label>
              <input 
                className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder="e.g. Small business owners, gen-z gamers"
                value={formData.targetAudience}
                onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Revenue Model</label>
              <input 
                className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all font-medium"
                placeholder="e.g. Subscription based, Transaction commission"
                value={formData.revenueModel}
                onChange={(e) => setFormData({...formData, revenueModel: e.target.value})}
              />
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <div>
              <label className="block text-sm font-semibold mb-2">Problem Statement</label>
              <textarea 
                className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all h-24"
                placeholder="What pain point are you solving?"
                value={formData.problemStatement}
                onChange={(e) => setFormData({...formData, problemStatement: e.target.value})}
              ></textarea>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Solution & Detail</label>
              <textarea 
                className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:ring-2 focus:ring-primary/20 transition-all h-32"
                placeholder="Describe your solution and how it works in detail..."
                value={formData.detailedDescription}
                onChange={(e) => setFormData({...formData, detailedDescription: e.target.value, solutionDescription: e.target.value.substring(0, 100)})}
              ></textarea>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-6 animate-fade-in">
            <div className="relative">
                <div className="w-24 h-24 border-4 border-primary/20 rounded-full"></div>
                <Loader2 className="absolute inset-0 m-auto text-primary animate-spin" size={48} />
            </div>
            <div>
                <h2 className="text-2xl font-bold text-slate-800">Analyzing Your Vision</h2>
                <p className="text-slate-500 mt-2">Our AI is processing market data and competitor benchmarks...</p>
            </div>
            <div className="max-w-md bg-primary/5 p-4 rounded-xl border border-primary/10 text-primary text-sm italic">
                "Fun fact: Most successful startups pivoted at least twice before finding their edge. Our report will help you find yours faster."
            </div>
        </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Progress Stepper */}
      <div className="flex items-center justify-between mb-12 px-4">
        {steps.map((s, i) => (
          <React.Fragment key={i}>
            <div className="flex flex-col items-center relative z-10">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold mb-2 transition-all ${
                step > i + 1 ? 'bg-success text-white' : 
                step === i + 1 ? 'bg-primary text-white shadow-lg shadow-primary/30' : 
                'bg-white text-slate-300 border-2'
              }`}>
                {step > i + 1 ? <CheckCircle2 size={20} /> : i + 1}
              </div>
              <p className={`text-xs font-bold uppercase tracking-wider ${step === i + 1 ? 'text-primary' : 'text-slate-400'}`}>{s.title}</p>
            </div>
            {i < steps.length - 1 && (
              <div className="flex-1 h-0.5 bg-slate-200 mx-4 -mt-6">
                <div className={`h-full transition-all duration-500 bg-success ${step > i + 1 ? 'w-full' : 'w-0'}`}></div>
              </div>
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="card shadow-premium relative overflow-hidden">
        {error && (
            <div className="mb-6 p-4 bg-error/10 text-error rounded-xl flex items-center gap-3 text-sm">
                <AlertCircle size={18} /> {error}
            </div>
        )}

        <div className="mb-8">
            <h2 className="text-2xl font-bold text-slate-800">Step {step}: {steps[step-1].title}</h2>
            <p className="text-slate-500">{steps[step-1].desc}</p>
        </div>

        <form onSubmit={handleSubmit}>
          {renderStep()}

          <div className="flex items-center justify-between mt-12 pt-8 border-t">
            <button
              type="button"
              disabled={step === 1}
              onClick={prevStep}
              className="flex items-center gap-2 font-semibold text-slate-400 hover:text-slate-600 disabled:opacity-0 transition-all"
            >
              <ChevronLeft size={20} /> Back
            </button>
            
            {step < 3 ? (
              <button
                type="button"
                onClick={nextStep}
                className="btn-primary flex items-center gap-2"
              >
                Continue <ChevronRight size={20} />
              </button>
            ) : (
              <button
                type="submit"
                className="btn-primary px-8 flex items-center gap-2 bg-gradient-to-r from-primary to-secondary border-none"
              >
                Analyze Idea <Rocket size={20} />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default SubmitIdea;
