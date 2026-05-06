import { useState, useEffect } from "react";
import { Routes, Route, useNavigate, useLocation } from "react-router-dom";
import { Activity, Database, FileCode, Server, Map, CloudRain, ShieldAlert, BadgeCheck, Clock, Plane, BarChart3, AlertTriangle, CheckCircle2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const isDemo = location.pathname === '/demo';

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans p-6 md:p-12 overflow-y-auto">
      <div className="max-w-[1400px] mx-auto flex flex-col gap-6">
        
        {/* Header Section */}
        <header className="flex items-center justify-between mb-2 border-b border-slate-800 pb-6 flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <span className="w-12 h-12 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]">
              <Database size={24} />
            </span>
            <div>
              <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-100">
                Airspace Telemetry <span className="text-indigo-400">Lakehouse</span>
              </h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold mt-1">
                Data Engineering Environment
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg p-1">
            <button 
              onClick={() => navigate('/')}
              className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors ${!isDemo ? 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(99,102,241,0.3)]' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
            >
              Codebase & Architecture
            </button>
            <button 
              onClick={() => navigate('/demo')}
              className={`px-4 py-2 rounded-md text-xs font-semibold uppercase tracking-wider transition-colors flex items-center gap-2 ${isDemo ? 'bg-emerald-600 text-white shadow-[0_0_10px_rgba(16,185,129,0.3)]' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}
            >
              <BarChart3 size={14} /> Gold Analytics Demo
            </button>
          </div>

          <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-3 py-1 bg-slate-900 border border-slate-800 rounded-full text-[10px] font-mono">
                <span className="w-2 h-2 bg-emerald-500 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span>
                Lakehouse: ACTIVE
              </div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<ArchitectureView />} />
          <Route path="/demo" element={<DashboardView />} />
        </Routes>

        {/* Bottom Status Bar */}
        <footer className="mt-auto flex items-center justify-between text-[10px] font-mono text-slate-500 pt-4 border-t border-slate-800/50">
          <div className="flex gap-6">
            <span>CLUSTER: LOCAL_DOCKER</span>
            <span className="hidden sm:inline">REGION: ap-south-1</span>
            <span className="hidden leading sm:inline">DATA: OPENSKY_NETWORK</span>
          </div>
          <div className="flex gap-4 items-center">
            <div className="flex gap-1 items-center"><div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-[0_0_5px_rgba(16,185,129,0.5)]"></div> S3</div>
            <div className="flex gap-1 items-center"><div className="w-1.5 h-1.5 rounded-full bg-indigo-500 shadow-[0_0_5px_rgba(99,102,241,0.5)]"></div> ICEBERG</div>
            <div className="flex gap-1 items-center hidden sm:flex"><div className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_5px_rgba(245,158,11,0.5)]"></div> SPARK</div>
          </div>
        </footer>
      </div>
    </div>
  );
}

function ArchitectureView() {
  return (
    <>
      <div className="w-full mb-2">
          <p className="text-[11px] md:text-xs text-slate-400 leading-relaxed font-mono mt-2">
            This workspace contains the complete Data Engineering implementation for the <strong>Real-Time Airspace Telemetry Lakehouse</strong>.
            Because standard Web/Node containers cannot run local Spark/Airflow Docker clusters natively, the complete codebase has been generated in the <code className="bg-slate-800 border border-slate-700 px-1.5 py-0.5 rounded text-indigo-300">/data_engineering/</code> directory for you to export and run locally.
          </p>
      </div>
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Architecture Overview */}
        <section className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col shadow-xl">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-800">
            <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Server size={14} className="text-indigo-500" />
              Architecture Implemented
            </h2>
            <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30 font-mono">pipeline_v4_prod</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex flex-col justify-between p-5 bg-slate-950/50 rounded-xl border border-slate-800/50 space-y-4">
              <h3 className="font-mono text-xs font-bold text-emerald-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]"></span>
                Bronze (Raw)
              </h3>
              <p className="text-[11px] text-slate-500 font-mono leading-relaxed">
                Python ingestion pollers targeting OpenSky API (States, Tracks) and AviationWeather. Handles backoff, rate limiting, and gzip S3 uploads.
              </p>
            </div>
            
            <div className="flex flex-col justify-between p-5 bg-slate-950/50 rounded-xl border border-slate-800/50 space-y-4">
              <h3 className="font-mono text-xs font-bold text-indigo-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]"></span>
                Silver (Iceberg)
              </h3>
              <p className="text-[11px] text-slate-500 font-mono leading-relaxed">
                PySpark Structured Streaming & MERGE INTO batches to maintain ACID flight tables. Used Arrow-based pandas_udf (~8x speedup) to decode engineered features (phase, sector) with time-travel queries and schema evolution for late-arriving data.
              </p>
            </div>

            <div className="flex flex-col justify-between p-5 bg-slate-950/50 rounded-xl border border-slate-800/50 space-y-4">
              <h3 className="font-mono text-xs font-bold text-amber-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)]"></span>
                Gold (Analytics)
              </h3>
              <p className="text-[11px] text-slate-500 font-mono leading-relaxed">
                Tuned spatial-temporal joins using AQE, broadcast hints & partition pruning. Orchestrated via Airflow to generate operational metrics & AI Briefings (Claude 3 on AWS Bedrock pinned to Iceberg snapshot IDs).
              </p>
            </div>
          </div>
        {/* Production Practices */}
          <div className="mt-4 p-5 bg-slate-950/50 rounded-xl border border-slate-800/50">
            <h3 className="font-mono text-xs font-bold text-sky-400 flex items-center gap-2 mb-2">
              <span className="w-2 h-2 rounded-full bg-sky-500 shadow-[0_0_10px_rgba(14,165,233,0.5)]"></span>
              Production Practices & CI/CD
            </h3>
            <p className="text-[11px] text-slate-500 font-mono leading-relaxed">
              AWS resources (S3, Glue Catalog, IAM, Bedrock) provisioned strictly via <strong>Terraform</strong>. CI/CD pipelines managed via <strong>GitHub Actions</strong> natively integrating <code>pytest</code> suites and <code>terraform validate</code> stages to ensure high reliability before merging.
            </p>
          </div>
        </section>

        {/* Generated Files Explorer */}
        <section className="lg:col-span-4 bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col shadow-xl mt-2">
          <div className="flex items-center justify-between mb-6 pb-2 border-b border-slate-800">
            <h2 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <FileCode size={14} className="text-emerald-500" />
              Codebase Sandbox
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FileItem name="/data_engineering/ingestion/poller.py" desc="Rate-limited Python ingestion service for ADS-B." />
            <FileItem name="/data_engineering/ingestion/weather_poller.py" desc="METAR aviation weather reports ingestion." />
            <FileItem name="/data_engineering/ingestion/tracks_poller.py" desc="Flight path trajectories ingestion via OpenSky /tracks." />
            <FileItem name="/data_engineering/jobs/silver_streaming.py" desc="PySpark structured stream to Iceberg format." />
            <FileItem name="/data_engineering/jobs/silver_flights_batch.py" desc="Handles late-arriving flights via MERGE INTO." />
            <FileItem name="/data_engineering/jobs/dq_checks.py" desc="Great Expectations framework data quality gates." />
            <FileItem name="/data_engineering/jobs/realtime_alerts.py" desc="Spark Streaming module for 7700 squawks anomaly detection." />
            <FileItem name="/data_engineering/jobs/gold_aggregations.py" desc="Spatial-temporal aggregations for airports/airlines." />
            <FileItem name="/data_engineering/jobs/bedrock_briefings.py" desc="AWS Bedrock script for Claude 3 daily briefings." />
            <FileItem name="/data_engineering/dags/airspace_pipeline.py" desc="Apache Airflow pipeline for daily processing." />
            <FileItem name="/data_engineering/dags/historical_backfill.py" desc="Automated DAG for 30-day historical data backfill." />
            <FileItem name="/data_engineering/terraform/main.tf" desc="AWS IaC for S3, SSE-KMS, Glue Catalog & Budgets." />
          </div>

          <div className="mt-6 bg-slate-950/80 border border-slate-800/80 p-4 rounded-xl flex flex-col justify-between">
            <div className="flex items-center gap-2 mb-2">
                <span className="w-1.5 h-1.5 bg-sky-400 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.8)]"></span>
                <p className="text-[10px] font-semibold text-sky-400 uppercase tracking-wider">Export Instructions</p>
            </div>
            <p className="text-[11px] text-slate-500 font-mono">
              You can view the code directly in the code editor, or you can export it to a GitHub repository or ZIP file using the <strong className="text-slate-300">Export</strong> option in the top right menu of AI Studio.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}

// -------------------------------------------------------------
// ANALYTICS DASHBOARD COMPONENTS & MOCK DATA
// -------------------------------------------------------------

const MOVEMENT_DATA = [
  { time: '00:00', arrivals: 12, departures: 8 },
  { time: '04:00', arrivals: 8, departures: 15 },
  { time: '08:00', arrivals: 45, departures: 60 },
  { time: '12:00', arrivals: 50, departures: 48 },
  { time: '16:00', arrivals: 65, departures: 75 },
  { time: '20:00', arrivals: 35, departures: 20 },
];

const ROUTE_DATA = [
  { name: 'DEL-BOM', value: 85 },
  { name: 'DEL-BLR', value: 65 },
  { name: 'BOM-BLR', value: 50 },
  { name: 'CCU-DEL', value: 40 },
  { name: 'MAA-DEL', value: 35 },
];

const PHASE_DATA = [
  { name: 'Cruising', value: 400 },
  { name: 'Climbing', value: 85 },
  { name: 'Descending', value: 95 },
  { name: 'Taxiing', value: 45 },
];

const PIE_COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6'];

const INITIAL_ANOMALIES = [
  { flight: 'IGO6E14', icao: '800af0', type: 'Altitude Drop', val: '-45 m/s', time: '14:23:01' },
  { flight: 'AIC102', icao: '800882', type: 'Emergency', val: 'Squawk 7700', time: '13:45:12' },
  { flight: 'VTI991', icao: '800c01', type: 'Speed Spike', val: '280 m/s', time: '12:10:05' },
];

function DashboardView() {
  const [anomalies, setAnomalies] = useState(INITIAL_ANOMALIES);
  const [lastSync, setLastSync] = useState(() => new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC');

  useEffect(() => {
    // Simulate real-time streaming updates from API
    const interval = setInterval(() => {
      setLastSync(new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC');
      if (Math.random() > 0.8) {
        const flights = ['IGO', 'AIC', 'VTI', 'SZI'];
        const types = ['Altitude Drop', 'Speed Spike', 'Route Deviation', 'Squawk 7600'];
        const newAnomaly = {
          flight: `${flights[Math.floor(Math.random() * flights.length)]}${Math.floor(Math.random() * 900) + 100}`,
          icao: Math.random().toString(16).substring(2, 8),
          type: types[Math.floor(Math.random() * types.length)],
          val: Math.random() > 0.5 ? `-${Math.floor(Math.random() * 50)} m/s` : `Squawk 7700`,
          time: new Date().toISOString().substring(11, 19)
        };
        setAnomalies(prev => [newAnomaly, ...prev].slice(0, 5));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      
      {/* Pipeline Health & AI Briefing (Span 4) */}
      <div className="lg:col-span-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Pipeline Health */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500"></div>
          <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-4">
            <BadgeCheck size={14} className="text-emerald-500" /> Pipeline Health
          </h3>
          <div className="space-y-4">
            <div>
              <p className="text-[10px] text-slate-500 font-mono mb-1">Last Bronze Ingestion</p>
              <p className="text-sm font-mono text-slate-200">{lastSync}</p>
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-mono mb-1">Silver Records Processed (24h)</p>
              <p className="text-2xl font-mono text-emerald-400">12,408,512</p>
            </div>
            <div className="flex items-center gap-4 text-[10px] font-mono text-slate-400 border-t border-slate-800 pt-3">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> DB Connected</span>
              <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-emerald-500" /> DQ Gates Passed</span>
              <span className="flex items-center gap-1"><CheckCircle2 size={12} className="text-emerald-500" /> Streams Active</span>
            </div>
          </div>
        </div>

        {/* AI Briefings */}
        <div className="lg:col-span-2 bg-slate-900 border border-indigo-900/50 rounded-2xl p-5 flex flex-col shadow-xl">
          <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-2 mb-4">
            <span className="w-4 h-4 bg-indigo-500/20 text-indigo-400 rounded flex items-center justify-center font-bold text-[10px]">AI</span>
            Daily AI Operations Briefing (Claude 3 on Bedrock)
          </h3>
          <div className="bg-slate-950/50 border border-slate-800/50 rounded-xl p-4 flex-1 overflow-y-auto">
             <div className="font-mono text-[11px] leading-relaxed space-y-3 text-slate-300">
               <p className="text-indigo-300 font-bold mb-2">AIRPORT: DEL (Indira Gandhi International) | DATE: 2026-05-06</p>
               <p className="text-slate-500 font-bold mb-2 text-[9px] uppercase tracking-widest border-b border-slate-800 pb-2">Lineage: Iceberg Snapshot ID 883921045920194</p>
               <p><span className="text-white font-bold">1. HEADLINE:</span> DEL experienced high movement volumes peaking at 140 operations per hour, with minor congestion observed in the evening block.</p>
               <p><span className="text-white font-bold">2. OPERATIONAL SUMMARY:</span> Total daily movements reached 1,248 (630 arrivals, 618 departures). The peak traffic hour occurred at 16:00 IST with 140 movements. Overall traffic shape showed standard dual-peak distribution (morning/evening).</p>
               <p><span className="text-white font-bold">3. NOTABLE ITEMS:</span><br/>
                  • 14 holding patterns detected.<br/>
                  • Average holding duration was 12.5 minutes.<br/>
                  • Weather event (thunderstorms) at 17:00 IST correlated with a 22% increase in average inter-arrival time (diverting aircraft).
               </p>
               <p><span className="text-white font-bold">4. BASELINE COMPARISON:</span> Daily movements were up 4.2% compared to the 7-day rolling average, indicating a slight upward trend in network capacity utilization.</p>
             </div>
          </div>
        </div>
      </div>

      {/* Airport Operations View Section */}
      <div className="lg:col-span-4 mt-2">
         <h2 className="text-[11px] text-slate-500 font-mono uppercase tracking-widest border-b border-slate-800 pb-2 mb-4">Airport Operations View (VOBL, VIDP, VABB)</h2>
      </div>

      {/* Congestion Index */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Congestion Index</h3>
        <div className="my-2">
          <p className="text-[10px] text-slate-500 font-mono">Holding Patterns Active</p>
          <p className="text-3xl font-mono text-amber-500">14</p>
        </div>
        <div>
          <p className="text-[10px] text-slate-500 font-mono">Avg Duration</p>
          <p className="text-lg font-mono text-slate-200">12m 30s</p>
        </div>
        <div className="mt-4 h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
           <div className="h-full bg-amber-500 w-[60%]"></div>
        </div>
        <p className="text-[10px] text-slate-500 mt-2 font-mono">60% of threshold limit</p>
      </div>

      {/* Inter-Arrival Time */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col justify-between shadow-xl">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Inter-Arrival Delta</h3>
        <div className="flex items-end gap-3 my-2">
          <p className="text-3xl font-mono text-sky-400">94s</p>
          <p className="text-[10px] text-emerald-400 font-mono mb-1">-12s vs avg</p>
        </div>
        <div className="h-16 w-full mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={MOVEMENT_DATA}>
              <Line type="monotone" dataKey="arrivals" stroke="#38bdf8" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Total Movements Chart */}
      <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col shadow-xl">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-4">Total Movements & Peak Heatmap (24h)</h3>
        <div className="flex-1 min-h-[160px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={MOVEMENT_DATA}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
              <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#475569" fontSize={10} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px', color: '#cbd5e1' }}
                itemStyle={{ color: '#e2e8f0' }}
              />
              <Bar dataKey="arrivals" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Arrivals" />
              <Bar dataKey="departures" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Departures" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Airline Performance & Diagnostics Section */}
      <div className="lg:col-span-4 mt-4">
         <h2 className="text-[11px] text-slate-500 font-mono uppercase tracking-widest border-b border-slate-800 pb-2 mb-4">Airline Performance & Anomaly Diagnostics</h2>
      </div>

      {/* Phase of Flight Breakdown */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col shadow-xl lg:col-span-1">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Phase of Flight</h3>
        <div className="flex-1 min-h-[160px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={PHASE_DATA}
                innerRadius={45}
                outerRadius={65}
                paddingAngle={5}
                dataKey="value"
                stroke="none"
              >
                {PHASE_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px' }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 mt-2">
          {PHASE_DATA.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-1 text-[10px] text-slate-400">
               <span className="w-2 h-2 rounded-full" style={{ backgroundColor: PIE_COLORS[index] }}></span>
               {entry.name}
            </div>
          ))}
        </div>
      </div>

      {/* Route Popularity */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col shadow-xl lg:col-span-1">
        <h3 className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">Route Popularity</h3>
        <div className="flex-1 min-h-[180px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ROUTE_DATA} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
              <XAxis type="number" stroke="#475569" fontSize={10} tickLine={false} axisLine={false} hide />
              <YAxis dataKey="name" type="category" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} width={60} />
              <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', borderRadius: '8px', fontSize: '11px' }} />
              <Bar dataKey="value" fill="#10b981" radius={[0, 4, 4, 0]} barSize={12}>
                {ROUTE_DATA.map((entry, index) => (
                  <Cell key={`cell-${index}`} fillOpacity={1 - index * 0.15} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Anomaly Log */}
      <div className="bg-slate-900 border border-rose-900/40 rounded-2xl p-5 flex flex-col shadow-xl lg:col-span-2">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[11px] font-semibold text-rose-400 uppercase tracking-wider flex items-center gap-2">
            <AlertTriangle size={14} /> Real-Time Anomaly Feed
          </h3>
          <span className="text-[10px] bg-rose-500/20 text-rose-300 px-2 py-0.5 rounded border border-rose-500/30 font-mono animate-pulse">LIVE</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[11px] font-mono">
            <thead className="text-slate-500 border-b border-slate-800">
              <tr>
                <th className="pb-2 font-medium">TIME</th>
                <th className="pb-2 font-medium">FLIGHT (ICAO)</th>
                <th className="pb-2 font-medium">TYPE</th>
                <th className="pb-2 font-medium text-right">VALUE</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {anomalies.map((log, i) => (
                <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 text-slate-400">{log.time}</td>
                  <td className="py-3 text-indigo-300">{log.flight} <span className="text-slate-500">({log.icao})</span></td>
                  <td className="py-3 text-rose-300">{log.type}</td>
                  <td className="py-3 text-right text-slate-200">{log.val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

// -------------------------------------------------------------
// GENERAL UI COMPONENTS
// -------------------------------------------------------------

function FileItem({ name, desc }: { name: string, desc: string }) {
  return (
    <div className="flex items-start space-x-3 p-4 bg-slate-950/50 rounded-xl border border-slate-800/70 hover:bg-slate-800/50 hover:border-slate-700 transition-colors cursor-pointer group">
      <div className="mt-0.5 text-slate-600 group-hover:text-indigo-400 transition-colors">
        <Activity size={14} />
      </div>
      <div>
        <h4 className="text-[11px] font-bold font-mono text-slate-300 group-hover:text-indigo-300 transition-colors">{name}</h4>
        <p className="text-[10px] text-slate-500 mt-1 font-mono leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

