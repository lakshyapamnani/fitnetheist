import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { useAdmin } from '../../context/AdminContext';
import { 
  Sparkles, 
  MessageSquare, 
  CheckCircle2, 
  XCircle, 
  Plus, 
  Trash2, 
  Star, 
  Clock, 
  ShieldCheck,
  Edit3,
  Save,
  X
} from 'lucide-react';

export const TransformationsAndTestimonialsView: React.FC = () => {
  const { transformations } = useApp();
  const { testimonials, updateTestimonialStatus, updateTestimonial, addTestimonial, deleteTestimonial } = useAdmin();

  const [activeTab, setActiveTab] = useState<'TESTIMONIALS' | 'TRANSFORMATIONS'>('TESTIMONIALS');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED'>('ALL');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({
    name: '',
    photo: '',
    quote: '',
    goal: '',
    challengeName: '',
    rating: 5,
    status: 'APPROVED' as 'PENDING' | 'APPROVED' | 'REJECTED'
  });
  const [isAdding, setIsAdding] = useState(false);
  const [newForm, setNewForm] = useState({
    name: '',
    photo: '/logo.jpg',
    quote: '',
    goal: '',
    challengeName: '1-on-1 Coaching',
    rating: 5,
    status: 'APPROVED' as 'PENDING' | 'APPROVED' | 'REJECTED'
  });

  const startEdit = (item: any) => {
    setEditingId(item.id);
    setEditForm({
      name: item.name || '',
      photo: item.photo || '/logo.jpg',
      quote: item.quote || '',
      goal: item.goal || '',
      challengeName: item.challengeName || '',
      rating: item.rating || 5,
      status: item.status || 'APPROVED'
    });
  };

  const handleSaveEdit = (id: string) => {
    updateTestimonial(id, editForm);
    setEditingId(null);
  };

  const handleAddNew = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newForm.name.trim() || !newForm.quote.trim()) return;
    addTestimonial(newForm);
    setNewForm({
      name: '',
      photo: '/logo.jpg',
      quote: '',
      goal: '',
      challengeName: '1-on-1 Coaching',
      rating: 5,
      status: 'APPROVED'
    });
    setIsAdding(false);
  };

  const safeTestimonials = Array.isArray(testimonials) ? testimonials : [];
  const safeTransformations = Array.isArray(transformations) ? transformations : [];

  const filteredTestimonials = safeTestimonials.filter(t => filterStatus === 'ALL' || t.status === filterStatus);

  return (
    <div id="transformations-testimonials-admin" className="space-y-6 font-mono-num text-xs">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="h-2 w-2 bg-[#FFC515]"></span>
            <span className="text-xs font-mono-num font-bold uppercase tracking-[0.25em] text-[#FFC515]">
              SOCIAL PROOF & CLIENT EVIDENCE
            </span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold uppercase tracking-tight font-display text-white">
            TRANSFORMATIONS & REVIEWS
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm font-mono-num mt-1">
            Moderate client review submissions, verify photo consent authenticity, and manage before/after cases.
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-zinc-900 border border-white/10 p-1">
          <button
            onClick={() => setActiveTab('TESTIMONIALS')}
            className={`px-3.5 py-2 uppercase font-bold text-[10px] ${
              activeTab === 'TESTIMONIALS' ? 'bg-[#FFC515] text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            TESTIMONIALS QUEUE ({safeTestimonials.filter(t => t.status === 'PENDING').length} PENDING)
          </button>
          <button
            onClick={() => setActiveTab('TRANSFORMATIONS')}
            className={`px-3.5 py-2 uppercase font-bold text-[10px] ${
              activeTab === 'TRANSFORMATIONS' ? 'bg-[#FFC515] text-black' : 'text-zinc-400 hover:text-white'
            }`}
          >
            TRANSFORMATIONS ({safeTransformations.length})
          </button>
        </div>
      </div>

      {activeTab === 'TESTIMONIALS' ? (
        <div className="space-y-4">
          
          {/* Status Filter & Add Button */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-zinc-500 uppercase font-bold">STATUS FILTER:</span>
              {(['ALL', 'PENDING', 'APPROVED', 'REJECTED'] as const).map(st => (
                <button
                  key={st}
                  onClick={() => setFilterStatus(st)}
                  className={`px-2.5 py-1 uppercase font-bold text-[10px] border ${
                    filterStatus === st 
                      ? 'bg-zinc-800 text-[#FFC515] border-[#FFC515]' 
                      : 'bg-zinc-950 text-zinc-500 border-white/5 hover:border-white/20'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
            <button
              onClick={() => setIsAdding(!isAdding)}
              className="px-3 py-1.5 bg-[#FFC515] text-black hover:bg-[#e5b012] font-bold text-[10px] uppercase flex items-center gap-1.5 transition-colors"
            >
              <Plus size={12} />
              <span>{isAdding ? 'CANCEL' : 'ADD TESTIMONIAL'}</span>
            </button>
          </div>

          {isAdding && (
            <form onSubmit={handleAddNew} className="bg-zinc-950 border border-[#FFC515]/40 p-5 space-y-4">
              <div className="text-xs font-bold text-[#FFC515] uppercase tracking-wider">NEW TESTIMONIAL (SYNCED TO REALTIME DB)</div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Client Name *"
                  value={newForm.name}
                  onChange={e => setNewForm({ ...newForm, name: e.target.value })}
                  className="bg-zinc-900 border border-white/10 px-3 py-2 text-white text-xs focus:border-[#FFC515] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Goal (e.g. Lost 8kg)"
                  value={newForm.goal}
                  onChange={e => setNewForm({ ...newForm, goal: e.target.value })}
                  className="bg-zinc-900 border border-white/10 px-3 py-2 text-white text-xs focus:border-[#FFC515] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Program / Challenge"
                  value={newForm.challengeName}
                  onChange={e => setNewForm({ ...newForm, challengeName: e.target.value })}
                  className="bg-zinc-900 border border-white/10 px-3 py-2 text-white text-xs focus:border-[#FFC515] focus:outline-none"
                />
                <input
                  type="text"
                  placeholder="Photo URL (default /logo.jpg)"
                  value={newForm.photo}
                  onChange={e => setNewForm({ ...newForm, photo: e.target.value })}
                  className="bg-zinc-900 border border-white/10 px-3 py-2 text-white text-xs focus:border-[#FFC515] focus:outline-none"
                />
              </div>
              <textarea
                required
                rows={3}
                placeholder="Testimonial description / quote *"
                value={newForm.quote}
                onChange={e => setNewForm({ ...newForm, quote: e.target.value })}
                className="w-full bg-zinc-900 border border-white/10 px-3 py-2 text-white text-xs focus:border-[#FFC515] focus:outline-none"
              />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <label className="text-[10px] text-zinc-400 uppercase">Rating:</label>
                  <select
                    value={newForm.rating}
                    onChange={e => setNewForm({ ...newForm, rating: Number(e.target.value) })}
                    className="bg-zinc-900 border border-white/10 px-2 py-1 text-white text-xs"
                  >
                    {[5, 4, 3, 2, 1].map(r => (
                      <option key={r} value={r}>{r} Stars</option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-[#FFC515] text-black font-bold text-[10px] uppercase hover:bg-[#e5b012]"
                >
                  SAVE TO REALTIME DB
                </button>
              </div>
            </form>
          )}

          {/* Testimonials List */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTestimonials.map(item => (
              <div key={item.id} className="bg-zinc-950 border border-white/10 p-5 flex flex-col justify-between space-y-4">
                
                <div className="space-y-3">
                  {editingId === item.id ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={e => setEditForm({ ...editForm, name: e.target.value })}
                        placeholder="Client Name"
                        className="w-full bg-zinc-900 border border-white/15 px-2.5 py-1.5 text-white text-xs focus:border-[#FFC515] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editForm.challengeName}
                        onChange={e => setEditForm({ ...editForm, challengeName: e.target.value })}
                        placeholder="Program / Challenge"
                        className="w-full bg-zinc-900 border border-white/15 px-2.5 py-1.5 text-white text-xs focus:border-[#FFC515] focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editForm.goal}
                        onChange={e => setEditForm({ ...editForm, goal: e.target.value })}
                        placeholder="Goal"
                        className="w-full bg-zinc-900 border border-white/15 px-2.5 py-1.5 text-white text-xs focus:border-[#FFC515] focus:outline-none"
                      />
                      <textarea
                        rows={3}
                        value={editForm.quote}
                        onChange={e => setEditForm({ ...editForm, quote: e.target.value })}
                        placeholder="Testimonial description / quote"
                        className="w-full bg-zinc-900 border border-white/15 px-2.5 py-1.5 text-white text-xs focus:border-[#FFC515] focus:outline-none"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <select
                          value={editForm.rating}
                          onChange={e => setEditForm({ ...editForm, rating: Number(e.target.value) })}
                          className="bg-zinc-900 border border-white/15 px-2 py-1 text-white text-xs"
                        >
                          {[5, 4, 3, 2, 1].map(r => (
                            <option key={r} value={r}>{r} Stars</option>
                          ))}
                        </select>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleSaveEdit(item.id)}
                            className="px-2.5 py-1 bg-[#FFC515] text-black font-bold text-[10px] uppercase flex items-center gap-1"
                          >
                            <Save size={11} /> SAVE
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="px-2 py-1 bg-zinc-800 text-zinc-300 font-bold text-[10px] uppercase flex items-center gap-1"
                          >
                            <X size={11} /> CANCEL
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-8 w-8 rounded-full overflow-hidden bg-zinc-800 border border-white/10">
                            <img src={item.photo || '/logo.jpg'} alt={item.name} className="h-full w-full object-cover" />
                          </div>
                          <div>
                            <span className="font-bold text-white block">{item.name}</span>
                            <span className="text-[10px] text-zinc-500">{item.challengeName}</span>
                          </div>
                        </div>

                        <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase border ${
                          item.status === 'APPROVED' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' 
                            : item.status === 'PENDING' 
                              ? 'bg-yellow-500/10 text-yellow-300 border-yellow-500/30' 
                              : 'bg-red-500/10 text-red-400 border-red-500/30'
                        }`}>
                          {item.status}
                        </span>
                      </div>

                      <p className="text-zinc-300 text-xs italic leading-relaxed">
                        "{item.quote}"
                      </p>

                      <div className="flex items-center gap-1 text-[#FFC515]">
                        {[...Array(item.rating || 5)].map((_, i) => (
                          <Star key={i} size={11} fill="currentColor" />
                        ))}
                        <span className="text-[10px] text-zinc-500 ml-1">Submitted {item.submittedDate}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Moderate & Edit buttons */}
                <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => startEdit(item)}
                      className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-white/10 uppercase font-bold flex items-center gap-1 transition-colors"
                    >
                      <Edit3 size={11} />
                      <span>EDIT</span>
                    </button>
                    <button
                      onClick={() => deleteTestimonial(item.id)}
                      className="px-2 py-1 bg-zinc-900 hover:bg-red-600/30 text-zinc-400 hover:text-red-300 border border-white/10 uppercase font-bold flex items-center gap-1 transition-colors"
                    >
                      <Trash2 size={11} />
                    </button>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {item.status !== 'APPROVED' && (
                      <button
                        onClick={() => updateTestimonialStatus(item.id, 'APPROVED')}
                        className="px-2.5 py-1 bg-emerald-600/20 hover:bg-emerald-600 text-emerald-300 hover:text-black border border-emerald-500/40 uppercase font-bold flex items-center gap-1 transition-colors"
                      >
                        <CheckCircle2 size={12} />
                        <span>APPROVE</span>
                      </button>
                    )}

                    {item.status !== 'REJECTED' && (
                      <button
                        onClick={() => updateTestimonialStatus(item.id, 'REJECTED')}
                        className="px-2.5 py-1 bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 uppercase font-bold flex items-center gap-1 transition-colors"
                      >
                        <XCircle size={12} />
                        <span>REJECT</span>
                      </button>
                    )}
                  </div>
                </div>

              </div>
            ))}
          </div>

        </div>
      ) : (
        /* Transformations Grid */
        <div className="grid md:grid-cols-3 gap-6">
          {safeTransformations.map(tr => (
            <div key={tr.id} className="bg-zinc-950 border border-white/10 overflow-hidden space-y-3">
              <div className="grid grid-cols-2 h-44 bg-zinc-900 border-b border-white/10">
                <div className="relative">
                  <img src={tr.beforePhoto || (tr as any).beforeImage} alt="Before" className="h-full w-full object-cover" />
                  <span className="absolute bottom-2 left-2 bg-black/80 px-1.5 py-0.5 text-[9px] font-bold text-zinc-400">
                    BEFORE
                  </span>
                </div>
                <div className="relative">
                  <img src={tr.afterPhoto || (tr as any).afterImage} alt="After" className="h-full w-full object-cover" />
                  <span className="absolute bottom-2 right-2 bg-[#FFC515] px-1.5 py-0.5 text-[9px] font-bold text-black">
                    AFTER
                  </span>
                </div>
              </div>

              <div className="p-4 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-white text-sm uppercase">{tr.name} ({tr.age}y)</span>
                  <span className="text-[#FFC515] font-bold">{tr.duration || (tr as any).timeframe}</span>
                </div>

                <div className="p-2 bg-zinc-900 border border-white/5 flex justify-between text-[11px]">
                  <span className="text-zinc-400">NET CHANGE:</span>
                  <span className="text-[#FFC515] font-bold">{tr.statChange || (tr as any).delta}</span>
                </div>

                <p className="text-zinc-400 text-xs italic line-clamp-2">
                  "{tr.quote}"
                </p>

                <div className="pt-2 flex items-center justify-between text-[10px] text-zinc-500">
                  <span className="flex items-center gap-1 text-emerald-400">
                    <ShieldCheck size={12} /> Consent Verified
                  </span>
                  <span className="text-white uppercase font-bold">{tr.keyStrategy}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};
