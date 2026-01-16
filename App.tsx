
import React, { useState, useEffect, useRef } from 'react';
import { 
  Menu, X, Settings, Home, LayoutDashboard, Image as ImageIcon, Users, 
  FileText, Bell, ShieldCheck, Mail, MapPin, Facebook, ArrowRight,
  HeartPulse, Activity, Stethoscope, ChevronRight, ChevronLeft, Trash2, Plus, Upload, XCircle
} from 'lucide-react';
import { 
  Notice, GalleryItem, CommitteeMember, Article, AboutUs, View, AppState 
} from './types';
import { fileToBase64, formatDate } from './utils';

// Default Data
const INITIAL_STATE: AppState = {
  notices: [{ id: '1', text: 'Welcome to the V-MAC Official Website!', createdAt: Date.now() }],
  about: {
    imageUrl: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&q=80&w=800',
    text: 'Veterinary Medicine and Animal Welfare Club (V-MAC) at Gono Bishwabidyalay is dedicated to the health and well-being of animals. We provide a platform for students to learn, share, and act for animal welfare.'
  },
  gallery: [],
  committee: [],
  articles: [],
  password: 'Chayon@1810695017'
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem('vmac_state');
    return saved ? JSON.parse(saved) : INITIAL_STATE;
  });
  const [view, setView] = useState<View>('home');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [noticeIndex, setNoticeIndex] = useState(0);

  // Admin Form States
  const [galleryFile, setGalleryFile] = useState<string | null>(null);
  const [galleryCaption, setGalleryCaption] = useState('');
  const [committeeFile, setCommitteeFile] = useState<string | null>(null);
  const [articleFile, setArticleFile] = useState<string | null>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('vmac_state', JSON.stringify(state));
  }, [state]);

  // Notice Slider Logic
  useEffect(() => {
    if (state.notices.length > 1) {
      const interval = setInterval(() => {
        setNoticeIndex((prev) => (prev + 1) % state.notices.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [state.notices]);

  const handleAdminLogin = () => {
    if (adminPasswordInput === state.password) {
      setIsAdminLoggedIn(true);
      setAdminPasswordInput('');
    } else {
      alert('Incorrect Password!');
    }
  };

  const updateState = (updater: (prev: AppState) => AppState) => {
    setState(updater);
  };

  const navTo = (v: View) => {
    setView(v);
    setIsMenuOpen(false);
    window.scrollTo(0, 0);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, setter: (val: string | null) => void) => {
    if (e.target.files?.[0]) {
      try {
        const base64 = await fileToBase64(e.target.files[0]);
        setter(base64);
      } catch (err) {
        alert("Failed to read file.");
      }
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const comment = (form.elements.namedItem('comment') as HTMLTextAreaElement).value;
    window.location.href = `mailto:vmac.gb.2025@gmail.com?subject=New Website Comment&body=${encodeURIComponent(comment)}`;
    form.reset();
    alert('Thank you! Redirecting to email...');
  };

  // --- RENDERING HELPERS ---

  const renderNoticeBoard = () => (
    <div className="bg-blue-600 text-white py-2 overflow-hidden sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 flex items-center">
        <div className="flex items-center gap-2 font-bold whitespace-nowrap bg-blue-800 px-3 py-1 rounded-full mr-4 text-xs uppercase tracking-wider">
          <Bell size={14} /> Notice
        </div>
        <div className="flex-1 relative h-6 overflow-hidden">
          {state.notices.length > 0 ? (
            <div className="transition-all duration-1000 transform flex items-center h-full">
               <p className="italic text-sm md:text-base animate-pulse">
                {state.notices[noticeIndex]?.text}
              </p>
            </div>
          ) : (
            <p className="italic text-sm">No active notices.</p>
          )}
        </div>
      </div>
    </div>
  );

  const renderHome = () => {
    const sortedGallery = [...state.gallery].sort((a, b) => b.createdAt - a.createdAt);
    const latestGallery = sortedGallery[0];
    const sortedCommittee = [...state.committee].sort((a, b) => a.position - b.position);
    const mainCommittee = sortedCommittee.slice(0, 2);
    const sortedArticles = [...state.articles].sort((a, b) => b.createdAt - a.createdAt);
    const latestArticle = sortedArticles[0];

    return (
      <div className="space-y-16 py-12">
        {/* About Section */}
        <section id="about" className="max-w-7xl mx-auto px-4 grid md:grid-cols-2 gap-10 items-center">
          <div className="relative group">
            <div className="absolute -inset-2 bg-blue-200 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition"></div>
            <img 
              src={state.about.imageUrl} 
              alt="About V-MAC" 
              className="relative rounded-2xl w-full h-[400px] object-cover shadow-2xl border-4 border-white"
            />
            <div className="absolute -bottom-4 -right-4 bg-white p-4 rounded-xl shadow-lg border border-blue-50">
              <HeartPulse className="text-blue-600" size={32} />
            </div>
          </div>
          <div>
            <h2 className="text-4xl font-bold text-blue-900 mb-6 flex items-center gap-3">
              <Stethoscope className="text-blue-500" /> About Us
            </h2>
            <div className="prose prose-blue text-slate-600 leading-relaxed text-lg whitespace-pre-line">
              {state.about.text}
            </div>
            <button 
              onClick={() => navTo('gallery')}
              className="mt-8 flex items-center gap-2 text-blue-600 font-semibold hover:gap-4 transition-all"
            >
              Explore our activities <ArrowRight size={20} />
            </button>
          </div>
        </section>

        {/* Latest Gallery */}
        <section className="bg-blue-50 py-16">
          <div className="max-w-7xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold text-blue-900 mb-4 flex justify-center items-center gap-2">
              <ImageIcon /> Gallery Highlights
            </h2>
            <p className="text-slate-500 mb-10">Capturing moments of care and dedication</p>
            {latestGallery ? (
              <div className="max-w-3xl mx-auto space-y-4">
                <div className="bg-white p-4 rounded-3xl shadow-xl overflow-hidden">
                  <img src={latestGallery.imageUrl} alt="Gallery" className="w-full h-[450px] object-cover rounded-2xl" />
                  <p className="mt-4 text-lg font-medium text-slate-700">{latestGallery.caption}</p>
                </div>
                <button 
                  onClick={() => navTo('gallery')}
                  className="bg-blue-600 text-white px-8 py-3 rounded-full hover:bg-blue-700 transition font-semibold shadow-lg shadow-blue-200"
                >
                  See All Photos
                </button>
              </div>
            ) : (
              <p className="text-slate-400 italic">No photos uploaded yet.</p>
            )}
          </div>
        </section>

        {/* Committee Members */}
        <section className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-blue-900 mb-10 flex justify-center items-center gap-2">
            <Users /> Committee Members
          </h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {mainCommittee.map((member) => (
              <div key={member.id} className="bg-white rounded-2xl p-6 shadow-lg border border-blue-50 transform hover:-translate-y-2 transition duration-300">
                <img src={member.photoUrl} alt={member.name} className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-blue-100 mb-4" />
                <h3 className="text-xl font-bold text-blue-900">{member.name}</h3>
                <p className="text-blue-600 font-medium">{member.title}</p>
              </div>
            ))}
          </div>
          {state.committee.length > 2 && (
            <button 
              onClick={() => navTo('committee')}
              className="mt-10 text-blue-600 font-bold border-b-2 border-blue-600 pb-1 hover:text-blue-800 hover:border-blue-800 transition"
            >
              See Full Committee
            </button>
          )}
          {state.committee.length === 0 && <p className="text-slate-400 italic">No committee members added.</p>}
        </section>

        {/* Articles */}
        <section className="bg-white py-16 border-y border-blue-100">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-3xl font-bold text-blue-900 mb-10 flex items-center gap-2">
              <FileText /> Recent Articles
            </h2>
            {latestArticle ? (
              <div className="grid md:grid-cols-2 gap-12 items-start bg-slate-50 p-8 rounded-3xl">
                <img src={latestArticle.photoUrl} className="w-full h-[400px] object-cover rounded-2xl shadow-lg" alt="" />
                <div className="space-y-4">
                  <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm font-bold">Latest Post</span>
                  <h3 className="text-3xl font-bold text-slate-800">{latestArticle.title}</h3>
                  <p className="text-sm text-slate-400">By {latestArticle.author} • {formatDate(latestArticle.createdAt)}</p>
                  <p className="text-slate-600 line-clamp-4 leading-relaxed whitespace-pre-line">{latestArticle.content}</p>
                  <button 
                    onClick={() => { setSelectedArticle(latestArticle); navTo('article-view'); }}
                    className="flex items-center gap-2 text-blue-600 font-bold hover:gap-3 transition-all"
                  >
                    Read More <ArrowRight size={18} />
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-slate-400 italic text-center">No articles published yet.</p>
            )}
            {state.articles.length > 1 && (
              <div className="mt-10 text-center">
                <button 
                  onClick={() => navTo('articles')}
                  className="bg-slate-100 text-slate-700 px-8 py-3 rounded-xl hover:bg-slate-200 transition font-semibold"
                >
                  Browse all articles
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Comment Section */}
        <section className="max-w-3xl mx-auto px-4 py-16 bg-blue-900 rounded-3xl text-white shadow-2xl mx-4 lg:mx-auto">
          <div className="text-center space-y-4 mb-10">
            <h2 className="text-3xl font-bold">Leave a Comment</h2>
            <p className="text-blue-200">Have questions? Send us a message directly.</p>
          </div>
          <form onSubmit={handleCommentSubmit} className="space-y-4">
            <textarea 
              name="comment"
              required
              placeholder="Write your message here..."
              className="w-full bg-blue-800 border-none rounded-2xl p-6 text-white placeholder-blue-300 focus:ring-2 focus:ring-blue-400 h-40 outline-none transition"
            ></textarea>
            <button 
              type="submit"
              className="w-full bg-white text-blue-900 font-bold py-4 rounded-2xl hover:bg-blue-50 transition-all flex items-center justify-center gap-2 text-lg shadow-xl"
            >
              Send via Email <Mail size={20} />
            </button>
          </form>
        </section>
      </div>
    );
  };

  const renderGalleryView = () => {
    const sorted = [...state.gallery].sort((a, b) => b.createdAt - a.createdAt);
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <button onClick={() => navTo('home')} className="mb-8 flex items-center gap-2 text-blue-600 font-bold hover:gap-3 transition-all"><ChevronLeft /> Back to Home</button>
        <h1 className="text-4xl font-bold text-blue-900 mb-12">Full Gallery News Feed</h1>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sorted.map(item => (
            <div key={item.id} className="bg-white rounded-3xl shadow-lg overflow-hidden border border-slate-100 p-3 flex flex-col h-full transform hover:scale-[1.02] transition">
              <img src={item.imageUrl} className="w-full h-72 object-cover rounded-2xl" alt="" />
              <div className="p-4 flex-1 flex flex-col justify-center">
                <p className="text-slate-700 font-medium text-center">{item.caption}</p>
                <p className="text-xs text-slate-400 text-center mt-2">{formatDate(item.createdAt)}</p>
              </div>
            </div>
          ))}
          {sorted.length === 0 && <div className="col-span-full py-20 text-center text-slate-400 italic">No photos in the gallery yet.</div>}
        </div>
      </div>
    );
  };

  const renderCommitteeView = () => {
    const sorted = [...state.committee].sort((a, b) => a.position - b.position);
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <button onClick={() => navTo('home')} className="mb-8 flex items-center gap-2 text-blue-600 font-bold hover:gap-3 transition-all"><ChevronLeft /> Back to Home</button>
        <h1 className="text-4xl font-bold text-blue-900 mb-12 text-center">V-MAC Committee Board</h1>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {sorted.map(member => (
            <div key={member.id} className="bg-white rounded-2xl p-6 shadow-md text-center border-t-4 border-blue-500 hover:shadow-xl transition">
              <img src={member.photoUrl} className="w-24 h-24 rounded-full mx-auto object-cover mb-4 ring-4 ring-blue-50 shadow-inner" alt="" />
              <h3 className="font-bold text-slate-800 text-lg">{member.name}</h3>
              <p className="text-blue-600 text-sm mb-2">{member.title}</p>
              <div className="inline-block px-2 py-1 bg-slate-100 rounded text-[10px] text-slate-400 font-bold uppercase">
                Rank #{member.position}
              </div>
            </div>
          ))}
          {sorted.length === 0 && <div className="col-span-full py-20 text-center text-slate-400 italic">Committee list is currently empty.</div>}
        </div>
      </div>
    );
  };

  const renderArticlesView = () => {
    const sorted = [...state.articles].sort((a, b) => b.createdAt - a.createdAt);
    return (
      <div className="max-w-7xl mx-auto px-4 py-12">
        <button onClick={() => navTo('home')} className="mb-8 flex items-center gap-2 text-blue-600 font-bold hover:gap-3 transition-all"><ChevronLeft /> Back to Home</button>
        <h1 className="text-4xl font-bold text-blue-900 mb-12">Knowledge Hub</h1>
        <div className="grid md:grid-cols-2 gap-8">
          {sorted.map(article => (
            <div key={article.id} className="bg-white rounded-3xl shadow-lg overflow-hidden flex flex-col md:flex-row border border-slate-50 hover:border-blue-100 transition">
              <img src={article.photoUrl} className="w-full md:w-48 h-48 object-cover" alt="" />
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">{article.title}</h3>
                  <p className="text-xs text-slate-400 mb-3">By {article.author} • {formatDate(article.createdAt)}</p>
                  <p className="text-slate-600 line-clamp-3 text-sm">{article.content}</p>
                </div>
                <button 
                  onClick={() => { setSelectedArticle(article); navTo('article-view'); }}
                  className="mt-4 text-blue-600 font-bold flex items-center gap-1 hover:gap-2 transition-all"
                >
                  Read Article <ArrowRight size={16} />
                </button>
              </div>
            </div>
          ))}
          {sorted.length === 0 && <div className="col-span-full py-20 text-center text-slate-400 italic">No articles published yet.</div>}
        </div>
      </div>
    );
  };

  const renderArticleContent = () => {
    if (!selectedArticle) return null;
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <button onClick={() => navTo('articles')} className="mb-8 flex items-center gap-2 text-blue-600 font-bold hover:gap-3 transition-all"><ChevronLeft /> Back to Articles</button>
        <article className="bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100">
          <img src={selectedArticle.photoUrl} className="w-full h-[450px] object-cover" alt="" />
          <div className="p-10">
            <h1 className="text-4xl font-bold text-slate-900 mb-4">{selectedArticle.title}</h1>
            <div className="flex items-center gap-3 mb-8 border-b border-slate-100 pb-6">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                {selectedArticle.author[0].toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-slate-800">{selectedArticle.author}</p>
                <p className="text-sm text-slate-400">{formatDate(selectedArticle.createdAt)}</p>
              </div>
            </div>
            <div className="max-h-[600px] overflow-y-auto custom-scrollbar pr-4 text-slate-600 leading-relaxed space-y-4 text-lg whitespace-pre-line">
              {selectedArticle.content}
            </div>
          </div>
        </article>
      </div>
    );
  };

  const renderAdminPanel = () => {
    if (!isAdminLoggedIn) {
      return (
        <div className="min-h-[60vh] flex items-center justify-center px-4">
          <div className="bg-white p-8 rounded-3xl shadow-2xl w-full max-w-md border border-slate-100">
            <div className="text-center space-y-3 mb-8">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <ShieldCheck size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">Admin Authentication</h2>
              <p className="text-slate-400">Enter the secure password to manage V-MAC</p>
            </div>
            <input 
              type="password"
              placeholder="Enter Password"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 mb-6 focus:ring-2 focus:ring-blue-500 outline-none transition"
              value={adminPasswordInput}
              onChange={(e) => setAdminPasswordInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAdminLogin()}
            />
            <button 
              onClick={handleAdminLogin}
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-xl hover:bg-blue-700 transition shadow-lg shadow-blue-100"
            >
              Unlock Dashboard
            </button>
            <p className="mt-6 text-center text-xs text-slate-400">Password protected area</p>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-12 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-blue-900 p-8 rounded-3xl text-white shadow-xl">
          <div>
            <h1 className="text-4xl font-bold">Admin Dashboard</h1>
            <p className="text-blue-200 mt-2">Update content and oversee club activities</p>
          </div>
          <div className="flex gap-4">
            <button 
              onClick={() => setIsAdminLoggedIn(false)}
              className="bg-white/10 hover:bg-white/20 px-6 py-2 rounded-xl border border-white/20 transition flex items-center gap-2"
            >
              <X size={18} /> Logout
            </button>
            <button onClick={() => navTo('home')} className="bg-blue-500 hover:bg-blue-600 px-6 py-2 rounded-xl transition font-bold shadow-lg">Visit Website</button>
          </div>
        </div>

        {/* Change Password */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2"><Settings size={20} className="text-blue-600" /> Security Settings</h2>
          <div className="flex gap-4 max-w-lg">
            <input 
              id="new-pass"
              type="password"
              placeholder="Set New Admin Password"
              className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 transition"
            />
            <button 
              onClick={() => {
                const val = (document.getElementById('new-pass') as HTMLInputElement).value;
                if(val) {
                  updateState(p => ({ ...p, password: val }));
                  alert('Admin password updated!');
                  (document.getElementById('new-pass') as HTMLInputElement).value = '';
                }
              }}
              className="bg-slate-800 text-white px-6 py-3 rounded-xl hover:bg-slate-900 transition font-bold"
            >
              Update
            </button>
          </div>
        </section>

        {/* Notice Management */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-blue-600"><Bell size={20} /> Notice Board Management</h2>
          <div className="space-y-4">
            <div className="flex gap-4">
              <input id="notice-in" className="flex-1 bg-slate-50 p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 transition" placeholder="New notice message..." />
              <button 
                onClick={() => {
                  const input = document.getElementById('notice-in') as HTMLInputElement;
                  if (input.value) {
                    updateState(p => ({ ...p, notices: [...p.notices, { id: Date.now().toString(), text: input.value, createdAt: Date.now() }] }));
                    input.value = '';
                  }
                }}
                className="bg-blue-600 text-white px-8 rounded-xl font-bold flex items-center gap-2 hover:bg-blue-700 transition">
                <Plus size={18} /> Add
              </button>
            </div>
            <div className="grid gap-2 max-h-60 overflow-y-auto custom-scrollbar">
              {state.notices.map(n => (
                <div key={n.id} className="flex justify-between items-center bg-slate-50 p-4 rounded-xl group hover:bg-blue-50 transition">
                  <span className="truncate flex-1 text-slate-700 font-medium">{n.text}</span>
                  <button onClick={() => updateState(p => ({ ...p, notices: p.notices.filter(x => x.id !== n.id) }))} className="text-red-400 hover:text-red-600 p-2 opacity-0 group-hover:opacity-100 transition">
                    <Trash2 size={18} />
                  </button>
                </div>
              ))}
              {state.notices.length === 0 && <p className="text-center text-slate-400 py-4 italic">No notices listed.</p>}
            </div>
          </div>
        </section>

        {/* About Management */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-blue-600"><LayoutDashboard size={20} /> Edit About Us Section</h2>
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider">About Content (Markdown allowed)</label>
              <textarea 
                className="w-full h-48 bg-slate-50 p-4 rounded-xl border border-slate-200 outline-none focus:ring-2 focus:ring-blue-500 transition font-mono text-sm"
                value={state.about.text}
                onChange={(e) => updateState(p => ({ ...p, about: { ...p.about, text: e.target.value } }))}
              />
            </div>
            <div className="space-y-4">
              <label className="block text-sm font-bold text-slate-500 uppercase tracking-wider">About Section Image</label>
              <div className="relative h-48 group overflow-hidden rounded-xl border-2 border-slate-100">
                <img src={state.about.imageUrl} className="w-full h-full object-cover" alt="" />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <label className="cursor-pointer bg-white text-slate-800 px-6 py-2 rounded-full font-bold shadow-lg hover:scale-110 transition">
                    Change Image
                    <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                      if (e.target.files?.[0]) {
                        const base64 = await fileToBase64(e.target.files[0]);
                        updateState(p => ({ ...p, about: { ...p.about, imageUrl: base64 } }));
                      }
                    }} />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Gallery Management */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-blue-600"><ImageIcon size={20} /> Gallery Management</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-slate-50 p-6 rounded-2xl border-2 border-dashed border-blue-200 flex flex-col items-center justify-center text-center space-y-4 hover:border-blue-400 transition">
              {galleryFile ? (
                <div className="relative w-full">
                  <img src={galleryFile} className="w-full h-32 object-cover rounded-lg shadow-md" alt="Preview" />
                  <button onClick={() => setGalleryFile(null)} className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full shadow-lg"><XCircle size={20} /></button>
                </div>
              ) : (
                <ImageIcon className="text-blue-300" size={48} />
              )}
              <div>
                <p className="font-bold text-slate-600">Add New Post</p>
                <p className="text-xs text-slate-400">Select an image to post to gallery</p>
              </div>
              <label className="w-full cursor-pointer bg-white border border-blue-200 py-2 rounded-xl text-blue-600 font-bold hover:bg-blue-50 transition flex items-center justify-center gap-2">
                <Upload size={16} /> Choose Image
                <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, setGalleryFile)} />
              </label>
              <input 
                className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none" 
                placeholder="Write a caption..." 
                value={galleryCaption}
                onChange={(e) => setGalleryCaption(e.target.value)}
              />
              <button 
                disabled={!galleryFile || !galleryCaption}
                onClick={() => {
                  if (galleryFile && galleryCaption) {
                    updateState(p => ({ ...p, gallery: [{ id: Date.now().toString(), imageUrl: galleryFile, caption: galleryCaption, createdAt: Date.now() }, ...p.gallery] }));
                    setGalleryFile(null);
                    setGalleryCaption('');
                  }
                }}
                className="bg-blue-600 text-white w-full py-3 rounded-xl font-bold disabled:opacity-50 hover:bg-blue-700 transition shadow-lg shadow-blue-100"
              >
                Post to Feed
              </button>
            </div>
            {state.gallery.map(item => (
              <div key={item.id} className="relative group rounded-2xl overflow-hidden shadow-md h-64 border border-slate-100">
                <img src={item.imageUrl} className="w-full h-full object-cover" alt="" />
                <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center p-4">
                  <p className="text-white text-xs text-center mb-4 line-clamp-2">{item.caption}</p>
                  <button onClick={() => updateState(p => ({ ...p, gallery: p.gallery.filter(x => x.id !== item.id) }))} className="bg-red-500 text-white p-3 rounded-full hover:scale-110 transition"><Trash2 size={20} /></button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Committee Management */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-blue-600"><Users size={20} /> Committee Member Management</h2>
          <div className="bg-blue-50 p-6 rounded-2xl mb-8 grid md:grid-cols-5 gap-4 items-end">
            <div className="md:col-span-1">
              <label className="text-[10px] font-bold text-blue-500 uppercase mb-1 block">Profile Photo</label>
              {committeeFile ? (
                 <div className="relative inline-block">
                    <img src={committeeFile} className="w-10 h-10 rounded-full object-cover border-2 border-white shadow-sm" />
                    <button onClick={() => setCommitteeFile(null)} className="absolute -top-1 -right-1 bg-white text-red-500 rounded-full shadow-xs"><XCircle size={12} /></button>
                 </div>
              ) : (
                <label className="cursor-pointer bg-white border border-blue-200 text-blue-600 p-2 rounded text-xs font-bold block text-center">Select Image<input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, setCommitteeFile)} /></label>
              )}
            </div>
            <div className="md:col-span-1">
              <label className="text-[10px] font-bold text-blue-500 uppercase mb-1 block">Full Name</label>
              <input id="cm-name" className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm" />
            </div>
            <div className="md:col-span-1">
              <label className="text-[10px] font-bold text-blue-500 uppercase mb-1 block">Designation / Title</label>
              <input id="cm-title" className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm" />
            </div>
            <div className="md:col-span-1">
              <label className="text-[10px] font-bold text-blue-500 uppercase mb-1 block">Rank Position (Number)</label>
              <input type="number" id="cm-pos" className="w-full bg-white border border-slate-200 p-2 rounded-lg text-sm" placeholder="1 for Leader..." />
            </div>
            <button 
              onClick={() => {
                const n = (document.getElementById('cm-name') as HTMLInputElement).value;
                const t = (document.getElementById('cm-title') as HTMLInputElement).value;
                const p = (document.getElementById('cm-pos') as HTMLInputElement).value;
                if (committeeFile && n && t && p) {
                  updateState(prev => ({ ...prev, committee: [...prev.committee, { id: Date.now().toString(), name: n, title: t, photoUrl: committeeFile, position: parseInt(p) }] }));
                  setCommitteeFile(null);
                  (document.getElementById('cm-name') as HTMLInputElement).value = '';
                  (document.getElementById('cm-title') as HTMLInputElement).value = '';
                  (document.getElementById('cm-pos') as HTMLInputElement).value = '';
                } else { alert("Please complete all member details."); }
              }}
              className="bg-blue-600 text-white py-2 rounded-xl font-bold hover:bg-blue-700 transition shadow-lg shadow-blue-100"
            >
              Add Member
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-4">
            {state.committee.sort((a,b)=>a.position-b.position).map(m => (
              <div key={m.id} className="bg-slate-50 p-4 rounded-xl text-center group relative border border-slate-100">
                <img src={m.photoUrl} className="w-16 h-16 rounded-full mx-auto object-cover border border-blue-100 shadow-sm" alt="" />
                <p className="mt-2 text-xs font-bold truncate text-slate-700">{m.name}</p>
                <p className="text-[10px] text-blue-500 font-medium truncate">{m.title}</p>
                <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition flex gap-1">
                  <button onClick={() => updateState(prev => ({ ...prev, committee: prev.committee.filter(x => x.id !== m.id) }))} className="bg-red-50 text-red-500 p-1 rounded-full shadow-sm"><Trash2 size={12} /></button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Article Management */}
        <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2 text-blue-600"><FileText size={20} /> Article Publishing Center</h2>
          <div className="space-y-6 mb-10 p-6 bg-slate-50 rounded-2xl border border-slate-200">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="md:col-span-2 space-y-4">
                <input id="art-title" className="w-full bg-white border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="Interesting Article Title" />
                <input id="art-author" className="w-full bg-white border border-slate-200 p-3 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition" placeholder="Author Full Name" />
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
                {articleFile ? (
                   <div className="relative w-full">
                      <img src={articleFile} className="w-full h-24 object-cover rounded shadow-inner" />
                      <button onClick={() => setArticleFile(null)} className="absolute -top-2 -right-2 bg-white text-red-500 rounded-full"><XCircle size={18} /></button>
                   </div>
                ) : (
                  <>
                    <ImageIcon className="text-slate-300" size={32} />
                    <label className="text-xs font-bold text-blue-600 cursor-pointer underline">Choose Header Image
                      <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, setArticleFile)} />
                    </label>
                  </>
                )}
              </div>
            </div>
            <textarea id="art-content" className="w-full h-48 bg-white border border-slate-200 p-4 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition text-sm leading-relaxed" placeholder="Type your article content here... (Supports multiple paragraphs)"></textarea>
            <button 
              onClick={() => {
                const t = (document.getElementById('art-title') as HTMLInputElement).value;
                const a = (document.getElementById('art-author') as HTMLInputElement).value;
                const c = (document.getElementById('art-content') as HTMLTextAreaElement).value;
                if(t && a && articleFile && c) {
                  updateState(p => ({ ...p, articles: [{ id: Date.now().toString(), title: t, author: a, photoUrl: articleFile, content: c, createdAt: Date.now() }, ...p.articles] }));
                  setArticleFile(null);
                  (document.getElementById('art-title') as HTMLInputElement).value = '';
                  (document.getElementById('art-author') as HTMLInputElement).value = '';
                  (document.getElementById('art-content') as HTMLTextAreaElement).value = '';
                  alert("Article Published!");
                } else { alert('Complete all fields and select a header photo.'); }
              }}
              className="bg-blue-600 text-white px-10 py-4 rounded-xl font-bold shadow-xl shadow-blue-100 hover:bg-blue-700 transition w-full md:w-auto"
            >
              Publish Article
            </button>
          </div>
          <div className="grid gap-4">
            {state.articles.map(a => (
              <div key={a.id} className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 group">
                <img src={a.photoUrl} className="w-16 h-16 object-cover rounded-lg shadow-sm" alt="" />
                <div className="flex-1">
                  <h4 className="font-bold text-slate-800">{a.title}</h4>
                  <p className="text-xs text-slate-400">By {a.author} • {formatDate(a.createdAt)}</p>
                </div>
                <button onClick={() => updateState(p => ({ ...p, articles: p.articles.filter(x => x.id !== a.id) }))} className="text-red-300 hover:text-red-500 p-2 opacity-50 group-hover:opacity-100 transition"><Trash2 size={20} /></button>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col selection:bg-blue-100 selection:text-blue-900">
      {renderNoticeBoard()}

      <header className="bg-white/90 backdrop-blur-md sticky top-10 z-40 border-b border-blue-50 py-4 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <div 
            onClick={() => navTo('home')}
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="bg-blue-600 p-2.5 rounded-2xl group-hover:rotate-12 transition-all duration-300 shadow-lg shadow-blue-200">
              <Activity className="text-white" size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-blue-900 leading-none tracking-tight">V-MAC</h1>
              <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mt-1">Gono University</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-10">
            <button onClick={() => navTo('home')} className={`font-bold transition-all relative py-2 ${view === 'home' ? 'text-blue-600 after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-blue-600' : 'text-slate-600 hover:text-blue-500'}`}>Home</button>
            <button onClick={() => navTo('gallery')} className={`font-bold transition-all relative py-2 ${view === 'gallery' ? 'text-blue-600 after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-blue-600' : 'text-slate-600 hover:text-blue-500'}`}>Gallery</button>
            <button onClick={() => navTo('committee')} className={`font-bold transition-all relative py-2 ${view === 'committee' ? 'text-blue-600 after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-blue-600' : 'text-slate-600 hover:text-blue-500'}`}>Committee</button>
            <button onClick={() => navTo('articles')} className={`font-bold transition-all relative py-2 ${view === 'articles' ? 'text-blue-600 after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-blue-600' : 'text-slate-600 hover:text-blue-500'}`}>Articles</button>
            <button onClick={() => navTo('admin')} className="bg-slate-50 text-slate-400 p-2.5 rounded-2xl hover:bg-blue-50 hover:text-blue-600 transition-all border border-slate-100"><Settings size={20} /></button>
          </nav>

          <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="md:hidden p-2 text-blue-600 hover:bg-blue-50 rounded-xl transition">
            {isMenuOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      <div className={`fixed inset-0 bg-white z-[60] pt-24 px-8 flex flex-col gap-6 md:hidden transition-all duration-500 transform ${isMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <button onClick={() => setIsMenuOpen(false)} className="absolute top-6 right-6 p-2 text-slate-400"><X size={32} /></button>
        <button onClick={() => navTo('home')} className="text-3xl font-black text-slate-800 flex items-center gap-5 hover:text-blue-600 transition"><Home size={32} /> Home</button>
        <button onClick={() => navTo('gallery')} className="text-3xl font-black text-slate-800 flex items-center gap-5 hover:text-blue-600 transition"><ImageIcon size={32} /> Gallery</button>
        <button onClick={() => navTo('committee')} className="text-3xl font-black text-slate-800 flex items-center gap-5 hover:text-blue-600 transition"><Users size={32} /> Committee</button>
        <button onClick={() => navTo('articles')} className="text-3xl font-black text-slate-800 flex items-center gap-5 hover:text-blue-600 transition"><FileText size={32} /> Articles</button>
        <button onClick={() => navTo('admin')} className="text-3xl font-black text-blue-600 flex items-center gap-5 mt-12 pt-12 border-t border-slate-100"><Settings size={32} /> Settings</button>
      </div>

      <main className="flex-1 animate-in fade-in duration-700">
        {view === 'home' && renderHome()}
        {view === 'gallery' && renderGalleryView()}
        {view === 'committee' && renderCommitteeView()}
        {view === 'articles' && renderArticlesView()}
        {view === 'admin' && renderAdminPanel()}
        {view === 'article-view' && renderArticleContent()}
      </main>

      <footer className="bg-slate-900 text-white pt-24 pb-12">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-16 border-b border-white/5 pb-20">
          <div className="space-y-8">
            <div className="flex items-center gap-3">
              <div className="bg-blue-600 p-3 rounded-2xl">
                <Activity size={24} />
              </div>
              <h2 className="text-3xl font-black tracking-tight">V-MAC</h2>
            </div>
            <p className="text-slate-400 leading-relaxed text-lg">
              Leading the way in veterinary education and animal welfare advocacy at Gono University. Passionate about professional animal care and student development.
            </p>
            <div className="flex gap-4">
              <a href="https://www.facebook.com/share/1VV4Y153qe/" target="_blank" rel="noopener noreferrer" className="bg-white/5 hover:bg-blue-600 p-4 rounded-2xl transition-all hover:scale-110 text-white shadow-xl">
                <Facebook size={24} />
              </a>
              <a href="mailto:vmac.gb.2025@gmail.com" className="bg-white/5 hover:bg-blue-600 p-4 rounded-2xl transition-all hover:scale-110 text-white shadow-xl">
                <Mail size={24} />
              </a>
            </div>
          </div>

          <div className="space-y-8">
            <h3 className="text-xl font-black border-l-4 border-blue-600 pl-4 uppercase tracking-wider">Our Location</h3>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-600/20 p-2 rounded-lg text-blue-500">
                  <MapPin size={24} />
                </div>
                <p className="text-slate-400 text-sm leading-relaxed">
                  Gono Bishwabidyalay (Gono University), Nolam, P.O. Mirzanagar via Savar Cantonment, Ashulia, Savar, Dhaka-1344, Bangladesh
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-blue-600/20 p-2 rounded-lg text-blue-500">
                  <Mail size={24} />
                </div>
                <p className="text-slate-400 text-sm font-bold">vmac.gb.2025@gmail.com</p>
              </div>
            </div>
          </div>

          <div className="space-y-8">
            <h3 className="text-xl font-black border-l-4 border-blue-600 pl-4 uppercase tracking-wider">Navigation</h3>
            <ul className="grid grid-cols-2 gap-y-4 text-slate-400 font-medium">
              <li><button onClick={() => navTo('home')} className="hover:text-blue-400 hover:translate-x-1 transition-all">Home</button></li>
              <li><button onClick={() => navTo('gallery')} className="hover:text-blue-400 hover:translate-x-1 transition-all">Gallery</button></li>
              <li><button onClick={() => navTo('committee')} className="hover:text-blue-400 hover:translate-x-1 transition-all">Committee</button></li>
              <li><button onClick={() => navTo('articles')} className="hover:text-blue-400 hover:translate-x-1 transition-all">Articles</button></li>
              <li><button onClick={() => navTo('admin')} className="hover:text-blue-400 hover:translate-x-1 transition-all">Admin Dashboard</button></li>
            </ul>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 mt-12 text-center space-y-4">
          <p className="text-slate-500 text-sm font-medium">© 2025 Veterinary Medicine and Animal Welfare Club (V-MAC). Professional Website Excellence.</p>
          <div className="flex items-center justify-center gap-2">
            <span className="h-px w-12 bg-slate-800"></span>
            <p className="text-[10px] text-slate-600 font-black uppercase tracking-[0.4em]">Developed by Robay Islam Chayon</p>
            <span className="h-px w-12 bg-slate-800"></span>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
