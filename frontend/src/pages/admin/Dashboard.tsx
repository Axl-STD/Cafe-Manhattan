import { useState, useEffect } from 'react';
import { ShoppingCart, Users, Package, TrendingUp, AlertCircle, Clock, CheckCircle } from 'lucide-react';
import api from '../../api/axios';

interface DashboardStats {
  pedidos_pendientes: number;
  pedidos_en_preparacion: number;
  pedidos_entregados: number;
  clientes_registrados: number;
  productos_disponibles: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const respuesta = await api.get('/admin/dashboard');
        setStats(respuesta.data);
      } catch (err: any) {
        setError('No se pudieron cargar las estadísticas del dashboard.');
      } finally {
        setCargando(false);
      }
    };
    fetchDashboard();
  }, []);

  if (cargando) {
    return <div className="text-center py-20 text-white/50 animate-pulse">Cargando métricas del panel...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-900/30 text-red-200 p-6 rounded-2xl flex items-center gap-4 backdrop-blur-md border border-red-500/30">
        <AlertCircle size={28} className="text-red-400" />
        <p className="font-medium text-lg">{error}</p>
      </div>
    );
  }

  const statCards = [
    { title: 'Pedidos Pendientes', value: stats?.pedidos_pendientes || 0, icon: <ShoppingCart size={28} className="text-white" />, trend: 'Requieren atención', color: 'from-orange-500 to-red-500' },
    { title: 'En Preparación', value: stats?.pedidos_en_preparacion || 0, icon: <Clock size={28} className="text-white" />, trend: 'En cocina', color: 'from-blue-500 to-indigo-500' },
    { title: 'Clientes', value: stats?.clientes_registrados || 0, icon: <Users size={28} className="text-white" />, trend: 'Registrados', color: 'from-emerald-400 to-emerald-600' },
    { title: 'Productos Activos', value: stats?.productos_disponibles || 0, icon: <Package size={28} className="text-white" />, trend: 'Disponibles', color: 'from-coffee-400 to-coffee-600' },
  ];

  return (
    <div className="space-y-8 animate-fade-in text-white">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white tracking-tight drop-shadow-md">Resumen de Operaciones</h1>
          <p className="text-white/60 mt-1">Métricas en tiempo real de tu cafetería</p>
        </div>
      </div>

      {/* Tarjetas de Estadísticas Glassmorphism */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <div 
            key={idx} 
            className="bg-white/5 backdrop-blur-xl p-6 rounded-[2rem] border border-white/10 flex flex-col justify-between relative overflow-hidden group hover:bg-white/10 transition-all duration-300 hover:shadow-[0_8px_32px_0_rgba(0,0,0,0.5)] hover:-translate-y-1"
          >
            {/* Decoration circle */}
            <div className={`absolute -right-6 -top-6 w-24 h-24 rounded-full bg-gradient-to-br ${stat.color} opacity-20 blur-2xl group-hover:opacity-40 transition-opacity duration-500`}></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} shadow-lg shadow-black/20`}>
                {stat.icon}
              </div>
            </div>
            <div className="relative z-10">
              <p className="text-sm font-medium text-white/60 mb-2 tracking-wide uppercase">{stat.title}</p>
              <h3 className="text-4xl font-bold text-white drop-shadow-sm">{stat.value}</h3>
              <p className="text-sm text-white/40 mt-3 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white/40"></span>
                {stat.trend}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Secciones Recientes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-10">
        <div className="bg-white/5 backdrop-blur-xl p-8 rounded-[2rem] border border-white/10 relative overflow-hidden group hover:bg-white/10 transition-colors duration-300 shadow-[0_8px_32px_0_rgba(0,0,0,0.3)]">
          <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-coffee-400 to-coffee-600"></div>
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <CheckCircle className="text-coffee-400" size={24} />
            Gestión Rápida
          </h2>
          <div className="text-white/60 space-y-4 leading-relaxed">
            <p>Utiliza el menú lateral para administrar <strong className="text-white font-semibold">productos, categorías, pedidos y usuarios</strong> con el nuevo diseño profesional.</p>
            <div className="p-4 bg-black/20 rounded-2xl border border-white/5">
              <p className="text-sm flex items-center gap-2"><CheckCircle size={16} className="text-coffee-400"/> Historial de pedidos y módulos en línea listos para gestionar.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
