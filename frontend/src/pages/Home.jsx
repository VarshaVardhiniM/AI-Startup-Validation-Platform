import { Link } from 'react-router-dom';
import { 
  Rocket, 
  ShieldCheck, 
  Target, 
  Users, 
  BarChart3, 
  FileText,
  ArrowRight
} from 'lucide-react';
import { motion } from 'framer-motion';
import ThemeToggle from '../components/ThemeToggle';

const Home = () => {
  const features = [
    {
      title: "AI Analysis",
      desc: "Deep dive into your business model using state-of-the-art LLMs.",
      icon: <Rocket className="text-primary" />
    },
    {
      title: "Market Validation",
      desc: "Analyze demand and potential market size for your specific niche.",
      icon: <Target className="text-secondary" />
    },
    {
      title: "Competitor Intel",
      desc: "Get a comprehensive list of direct and indirect competitors.",
      icon: <ShieldCheck className="text-accent" />
    },
    {
      title: "Startup Mentor",
      desc: "24/7 AI-powered guidance for scaling and growth strategies.",
      icon: <Users className="text-primary" />
    },
    {
      title: "Detailed Reports",
      desc: "Download professional PDF reports for investors or stakeholders.",
      icon: <FileText className="text-secondary" />
    },
    {
      title: "Metrics Dashboard",
      desc: "Track your idea's feasibility score and improvement progress.",
      icon: <BarChart3 className="text-accent" />
    }
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors duration-200">
      {/* Hero Section */}
      <nav className="fixed top-0 w-full glass z-50 px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <img src="/logo.png" alt="Idealyze Logo" className="w-9 h-9 object-contain shrink-0" />
          <span className="font-bold text-xl leading-none text-slate-900 dark:text-slate-100">Idealyze</span>
        </div>
        <div className="flex items-center gap-3 sm:gap-4">
          <ThemeToggle />
          <Link to="/login" className="px-4 sm:px-5 py-2 font-medium text-slate-700 dark:text-slate-200 hover:text-primary transition-colors">Login</Link>
          <Link to="/register" className="btn-primary">Get Started</Link>
        </div>
      </nav>

      <section className="pt-40 pb-20 px-8 relative">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 dark:text-white leading-tight mb-6">
              Validate Your <span className="text-primary dark:text-indigo-400">Startup Idea</span> Before Building It.
            </h1>
            <p className="text-xl text-slate-600 dark:text-slate-300 mb-10 leading-relaxed max-w-xl">
              Don't waste months on ideas that won't scale. Our AI-driven platform provides instant, professional-grade market validation, competitor analysis, and feasibility reports.
            </p>
            <div className="flex gap-4">
              <Link to="/register" className="btn-primary px-8 py-4 text-lg flex items-center gap-2 group">
                Start Validating Now
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <a href="#how-it-works" className="btn-secondary px-8 py-4 text-lg inline-flex items-center">How It Works</a>
            </div>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="relative"
          >
            <div className="w-full h-[500px] bg-gradient-to-br from-primary/10 to-secondary/10 dark:from-primary/20 dark:to-secondary/20 rounded-3xl border border-white dark:border-slate-800 p-8 overflow-hidden shadow-2xl relative z-10">
                {/* Mock UI elements */}
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-lg p-6 mb-4 animate-pulse">
                    <div className="h-4 w-1/2 bg-slate-100 dark:bg-slate-800 rounded mb-4"></div>
                    <div className="h-2 w-full bg-slate-50 dark:bg-slate-800 rounded mb-2"></div>
                    <div className="h-2 w-full bg-slate-50 dark:bg-slate-800 rounded"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md p-6 h-40">
                        <div className="h-12 w-12 bg-primary/10 dark:bg-primary/20 rounded-full mb-4"></div>
                        <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded"></div>
                    </div>
                     <div className="bg-white dark:bg-slate-900 rounded-xl shadow-md p-6 h-40">
                        <div className="h-12 w-12 bg-secondary/10 dark:bg-secondary/20 rounded-full mb-4"></div>
                        <div className="h-4 w-full bg-slate-100 dark:bg-slate-800 rounded"></div>
                    </div>
                </div>
            </div>
            {/* Decors */}
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-primary/20 rounded-full blur-3xl"></div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white dark:bg-slate-900 px-8">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <h2 className="text-4xl font-bold mb-4 text-slate-900 dark:text-white">Everything You Need To Succeed</h2>
          <p className="text-slate-500 dark:text-slate-400 text-lg">Precision tools for modern entrepreneurs.</p>
        </div>
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((f, i) => (
            <motion.div
              key={i}
              whileHover={{ y: -10 }}
              className="card border border-slate-100 dark:border-slate-800 flex flex-col items-start"
            >
              <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center mb-6 shadow-sm">
                {f.icon}
              </div>
              <h3 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">{f.title}</h3>
              <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-8 bg-slate-50 dark:bg-slate-950 scroll-mt-20">
        <div className="max-w-4xl mx-auto grid md:grid-cols-3 gap-12 relative">
          <div className="text-center relative z-10">
            <div className="w-16 h-16 bg-primary text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-lg shadow-primary/30">1</div>
            <h4 className="font-bold text-xl mb-2 text-slate-900 dark:text-white">Submit Idea</h4>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">Tell us about your startup concept, problem, and target audience.</p>
          </div>
          <div className="text-center relative z-10">
            <div className="w-16 h-16 bg-secondary text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-lg shadow-secondary/30">2</div>
            <h4 className="font-bold text-xl mb-2 text-slate-900 dark:text-white">AI Analysis</h4>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">Our Gemini-powered engine scans markets and processes data.</p>
          </div>
          <div className="text-center relative z-10">
            <div className="w-16 h-16 bg-accent text-white rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6 shadow-lg shadow-accent/30">3</div>
            <h4 className="font-bold text-xl mb-2 text-slate-900 dark:text-white">Receive Report</h4>
            <p className="text-slate-500 dark:text-slate-400 text-sm leading-relaxed">Get a professional validation score and a full feasibility roadmap.</p>
          </div>
          {/* Connector Line */}
          <div className="hidden md:block absolute top-8 left-[10%] right-[10%] h-0.5 bg-slate-200 dark:bg-slate-800 -z-0"></div>
        </div>
      </section>
    </div>
  );
};

export default Home;
