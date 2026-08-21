import { MapPin, Mail } from 'lucide-react';

export default function Historia() {
  return (
    <div className="flex-grow bg-[#FAF6F0] py-12 px-4 sm:px-6 lg:px-8 text-[#382320] min-h-[85vh] animate-fade-in relative">
      <div className="max-w-5xl mx-auto">

        {/* Tarjeta Principal Estilo Apple Glassmorphism (Sin el título superior 'Nuestra Historia') */}
        <div className="bg-white/80 backdrop-blur-2xl rounded-[2.5rem] border border-white/80 p-8 sm:p-12 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.06)] text-[#382320] mb-8 animate-slide-up">
          
          <div className="flex items-center gap-2 text-[#8c6756] font-extrabold text-xs uppercase tracking-widest mb-3">
            <MapPin size={16} /> Guatemala, Centroamérica
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#382320] mb-8 font-display tracking-tight">
            El Comienzo de Todo
          </h2>

          <div className="space-y-6 text-stone-600 leading-relaxed text-base font-medium mb-10">
            <p>
              Fundada en la <strong className="text-[#382320]">Ciudad de Guatemala</strong>, Cafetería Manhattan nació del profundo amor por el café de especialidad y la visión de brindar a nuestra comunidad un espacio acogedor donde compartir momentos memorables alrededor de una taza perfecta.
            </p>
            <p>
              Nuestra travesía comenzó recorriendo las fincas cafetaleras más distinguidas del país, seleccionando minuciosamente granos cultivados en microclimas privilegiados de tierras volcánicas. Cada grano que utilizamos es cosechado a mano y tostado artesanalmente para resaltar sus notas de sabor más puras y características.
            </p>
            <p>
              A lo largo de los años, nos hemos dedicado a perfeccionar cada método de extracción, combinando técnicas tradicionales de barismo con un enfoque moderno. Nuestro compromiso se refleja en el esmero constante por ofrecer bebidas excepcionales y un servicio cálido que hace sentir a cada visitante como en casa.
            </p>
          </div>

          {/* Galería de 2 Imágenes Extendidas de Cafetería */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="h-72 sm:h-80 rounded-[2rem] overflow-hidden shadow-sm border border-white/80 group">
              <img 
                src="https://images.unsplash.com/photo-1521017432531-fbd92d768814?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                alt="Ambiente acogedor de Cafetería Manhattan" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div className="h-72 sm:h-80 rounded-[2rem] overflow-hidden shadow-sm border border-white/80 group">
              <img 
                src="https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
                alt="Barista preparando café de especialidad" 
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>

        </div>

        {/* Fila Minimalista de Iconos Pequeños en Color Oscuro Principal (#382320) */}
        <div className="bg-white/80 backdrop-blur-2xl rounded-[2rem] border border-white/80 p-6 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.06)] animate-slide-up flex flex-wrap items-center justify-between gap-4">
          <span className="font-extrabold text-sm text-[#382320] font-display">
            Síguenos en Redes Sociales
          </span>

          <div className="flex items-center gap-3">
            {/* Instagram Pequeño */}
            <div 
              title="Instagram: @cafeteria.manhattan"
              className="w-10 h-10 rounded-full bg-[#382320] text-white flex items-center justify-center shadow-xs hover:bg-[#4e362e] transition-all cursor-default"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
              </svg>
            </div>

            {/* Facebook Pequeño */}
            <div 
              title="Facebook: Cafetería Manhattan GT"
              className="w-10 h-10 rounded-full bg-[#382320] text-white flex items-center justify-center shadow-xs hover:bg-[#4e362e] transition-all cursor-default"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </div>

            {/* TikTok Pequeño */}
            <div 
              title="TikTok: @cafemanhattan_gt"
              className="w-10 h-10 rounded-full bg-[#382320] text-white flex items-center justify-center shadow-xs hover:bg-[#4e362e] transition-all cursor-default"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.82.56-1.36 1.49-1.43 2.48-.1 1.2.42 2.4 1.34 3.12.94.75 2.25.92 3.37.53 1.08-.36 1.95-1.25 2.29-2.33.15-.53.19-1.08.18-1.63-.02-5.18-.01-10.37-.01-15.55z"/>
              </svg>
            </div>

            {/* Correo Pequeño */}
            <div 
              title="Correo: contacto@cafemanhattan.gt"
              className="w-10 h-10 rounded-full bg-[#382320] text-white flex items-center justify-center shadow-xs hover:bg-[#4e362e] transition-all cursor-default"
            >
              <Mail size={18} />
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
