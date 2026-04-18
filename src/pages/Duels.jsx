import React, { useState, useEffect } from "react";
import { supabase } from "@/supabase/supabaseClient";
import { useAuth } from "@/lib/AuthContext";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Swords, Trophy, Clock, Plus, Loader2, Flame, Search, ChevronRight, 
  X, Check, BookOpen, Headphones, Play, Brain, Zap, TrendingUp, 
  MessageCircle, Send, Target, Calendar, AlertCircle
} from "lucide-react";
import UserAvatar from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { format, differenceInDays, addDays } from "date-fns";
import { fr } from "date-fns/locale";
import { toast } from "sonner";

// --- CONFIGURATION ET CONTENU ---
const DUEL_TYPES = [
  { id: "books", emoji: "📚", title: "Livres", desc: "Le plus de livres lus", icon: BookOpen, color: "text-blue-400", bg: "bg-blue-500/10" },
  { id: "podcasts", emoji: "🎧", title: "Podcasts", desc: "Le plus d'épisodes écoutés", icon: Headphones, color: "text-green-400", bg: "bg-green-500/10" },
  { id: "kp", emoji: "⚡", title: "Knowledge Points", desc: "Le plus de KP gagnés", icon: Zap, color: "text-yellow-400", bg: "bg-yellow-500/10" },
  { id: "streak", emoji: "🔥", title: "Streak", desc: "Maintenir son meilleur streak", icon: Flame, color: "text-orange-400", bg: "bg-orange-500/10" },
  { id: "mixed", emoji: "🧠", title: "Polymathe", desc: "Mix Livres + Podcasts + Vidéos", icon: Brain, color: "text-purple-400", bg: "bg-purple-500/10" },
  { id: "videos", emoji: "🎬", title: "Vidéos", desc: "Le plus de vidéos regardées", icon: Play, color: "text-red-400", bg: "bg-red-500/10" },
];

const TAUNTS = [
  "Tu dors ou quoi ? 😴",
  "Regarde-moi passer devant ! 🏎️",
  "Le savoir est une arme, la mienne est chargée. 🔫",
  "C'est tout ce que tu as ? 🧐",
  "La victoire est un plat qui se mange chaud. 🔥",
];

const DUEL_IDEAS = [
  "📚 Lire 3 livres en 2 semaines",
  "🎧 50 épisodes de podcast en 1 mois",
  "⚡ 1000 KP en 7 jours",
  "🔥 Streak parfait sur 30 jours",
  "🧠 1 contenu de chaque type en 1 semaine",
];

// --- COMPOSANT CARTE DE DUEL ---
function DuelCard({ duel, currentUser }) {
  const [expanded, setExpanded] = useState(false);
  const [showUpdateKP, setShowUpdateKP] = useState(false);
  const [kpInput, setKpInput] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [taunt, setTaunt] = useState("");
  const qc = useQueryClient();

  const isChallenger = duel.challenger_id === currentUser.id;
  const myKP = isChallenger ? (duel.challenger_kp || 0) : (duel.opponent_kp || 0);
  const theirKP = isChallenger ? (duel.opponent_kp || 0) : (duel.challenger_kp || 0);
  const opponentName = isChallenger ? (duel.opponent_name || "Adversaire") : (duel.challenger_name || "Challenger");
  
  const totalKP = (myKP + theirKP) || 1;
  const myPct = Math.round((myKP / totalKP) * 100);
  const daysLeft = duel.end_date ? Math.max(0, differenceInDays(new Date(duel.end_date), new Date())) : 0;
  const typeInfo = DUEL_TYPES.find(t => t.id === duel.duel_type) || DUEL_TYPES[2];

  const updateKPMutation = useMutation({
    mutationFn: async (newKP) => {
      const field = isChallenger ? 'challenger_kp' : 'opponent_kp';
      const { error } = await supabase.from('duels').update({ [field]: newKP }).eq('id', duel.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["duels"] });
      setShowUpdateKP(false);
      setKpInput("");
      toast.success("Score mis à jour !");
    },
  });

  const sendTaunt = (msg) => {
    toast.info(`Message envoyé à ${opponentName} : ${msg}`);
    setTaunt("");
    setShowChat(false);
  };

  return (
    <motion.div layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl transition-all group">
      
      {/* Header de la carte */}
      <div className={`${typeInfo.bg} px-4 py-3 flex items-center justify-between border-b border-border`}>
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded-lg bg-background/50 ${typeInfo.color}`}>
            <typeInfo.icon className="w-4 h-4" />
          </div>
          <span className="text-xs font-black uppercase tracking-widest">{typeInfo.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className={`text-[9px] px-2 py-0.5 rounded-full font-bold shadow-sm ${
            duel.status === "active" ? "bg-green-500 text-white" : "bg-secondary text-muted-foreground"
          }`}>
            {duel.status === "active" ? "LIVE" : "FINI"}
          </span>
        </div>
      </div>

      <div className="p-5">
        {/* Versus Display */}
        <div className="flex items-center justify-between mb-6 relative">
          <div className="w-1/3 text-center z-10">
            <UserAvatar user={currentUser} size="md" className="mx-auto mb-2 ring-2 ring-accent ring-offset-2 ring-offset-background" />
            <p className="text-[10px] font-bold text-muted-foreground uppercase truncate">Moi</p>
            <motion.p key={myKP} initial={{ scale: 1.2, color: "#fbbf24" }} animate={{ scale: 1, color: "currentColor" }} className="text-2xl font-black">{myKP}</motion.p>
          </div>

          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="h-px w-full bg-gradient-to-r from-transparent via-border to-transparent" />
            <div className="bg-background px-2 border border-border rounded-full italic text-[10px] font-black text-muted-foreground z-20">VS</div>
          </div>

          <div className="w-1/3 text-center z-10">
            <div className="w-10 h-10 rounded-full bg-secondary mx-auto mb-2 flex items-center justify-center font-black text-muted-foreground border border-border">?</div>
            <p className="text-[10px] font-bold text-muted-foreground uppercase truncate px-1">{opponentName}</p>
            <p className="text-2xl font-black">{theirKP}</p>
          </div>
        </div>

        {/* Progress Logic */}
        <div className="space-y-2 mb-6">
          <div className="flex justify-between items-end">
            <span className="text-[10px] font-black text-accent uppercase tracking-tighter">
              {myKP > theirKP ? "🔥 Tu mènes la danse" : myKP === theirKP ? "🤝 Égalité parfaite" : "⚠️ Il te rattrape !"}
            </span>
            <span className="text-[10px] font-bold text-muted-foreground">{myPct}%</span>
          </div>
          <Progress value={myPct} className="h-2.5 bg-secondary" />
        </div>

        {/* Action Buttons */}
        {duel.status === "active" && (
          <div className="grid grid-cols-4 gap-2 mb-4">
            <Button variant="outline" className="col-span-3 h-9 font-black text-[10px] uppercase tracking-wider hover:bg-accent hover:text-white transition-all" 
                    onClick={() => setShowUpdateKP(!showUpdateKP)}>
              <TrendingUp className="w-3 h-3 mr-2" /> Actualiser mon score
            </Button>
            <Button variant="secondary" className="h-9" onClick={() => setShowChat(!showChat)}>
              <MessageCircle className="w-4 h-4" />
            </Button>
          </div>
        )}

        {/* Expandable Sections (Taunts & Update) */}
        <AnimatePresence>
          {showUpdateKP && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
              <div className="p-3 bg-accent/5 rounded-2xl border border-accent/20 flex gap-2">
                <Input type="number" placeholder="Nouveau score..." value={kpInput} onChange={e => setKpInput(e.target.value)} className="h-9 font-bold text-xs" />
                <Button size="sm" className="h-9 font-black" onClick={() => updateKPMutation.mutate(Number(kpInput))} disabled={!kpInput || updateKPMutation.isPending}>
                  {updateKPMutation.isPending ? <Loader2 className="animate-spin w-4 h-4" /> : "VALIDER"}
                </Button>
              </div>
            </motion.div>
          )}

          {showChat && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden mb-4">
              <div className="p-3 bg-secondary/30 rounded-2xl space-y-2">
                <p className="text-[9px] font-black uppercase text-muted-foreground mb-1">Envoyer une pique :</p>
                <div className="flex flex-wrap gap-1">
                  {TAUNTS.map((t, i) => (
                    <button key={i} onClick={() => sendTaunt(t)} className="text-[10px] bg-background border border-border px-2 py-1 rounded-lg hover:border-accent transition-colors">
                      {t}
                    </button>
                  ))}
                </div>
                <div className="flex gap-2 mt-2">
                  <Input placeholder="Message perso..." value={taunt} onChange={e => setTaunt(e.target.value)} className="h-8 text-[10px]" />
                  <Button size="sm" variant="ghost" className="h-8" onClick={() => sendTaunt(taunt)} disabled={!taunt}><Send className="w-3 h-3" /></Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer info */}
        <div className="flex items-center justify-between pt-4 border-t border-border/50">
          <div className="flex items-center gap-1.5 text-muted-foreground">
            <Clock className="w-3 h-3" />
            <span className="text-[10px] font-bold uppercase">{daysLeft} jours restants</span>
          </div>
          <button onClick={() => setExpanded(!expanded)} className="text-[10px] font-black text-muted-foreground hover:text-foreground flex items-center gap-1 uppercase transition-colors">
            {expanded ? "Moins" : "Infos"}
            <ChevronRight className={`w-3 h-3 transition-transform ${expanded ? "rotate-90" : ""}`} />
          </button>
        </div>

        {expanded && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-4 space-y-2">
            <div className="bg-muted/30 rounded-xl p-3 text-[11px] space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground font-medium">Débuté le</span>
                <span className="font-bold">{format(new Date(duel.start_date), "dd MMM yyyy", { locale: fr })}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground font-medium">Adversaire</span>
                <span className="font-bold truncate max-w-[120px]">{duel.opponent_email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground font-medium">Objectif</span>
                <span className="text-accent font-black">GAGNER</span>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}

// --- COMPOSANT PRINCIPAL ---
export default function Duels() {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showNew, setShowNew] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedType, setSelectedType] = useState(null);
  const [opponentSearch, setOpponentSearch] = useState("");
  const [selectedOpponent, setSelectedOpponent] = useState(null);
  const [duration, setDuration] = useState(7);
  const [randomIdea, setRandomIdea] = useState("");

  useEffect(() => {
    setRandomIdea(DUEL_IDEAS[Math.floor(Math.random() * DUEL_IDEAS.length)]);
  }, [step]);

  const { data: duels = [], isLoading } = useQuery({
    queryKey: ["duels", user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('duels')
        .select('*')
        .or(`challenger_id.eq.${user.id},opponent_id.eq.${user.id}`)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!user?.id,
  });

  const { data: usersFound = [], isFetching: isSearching } = useQuery({
    queryKey: ["search-user-profiles", opponentSearch],
    queryFn: async () => {
      if (opponentSearch.length < 2) return [];
      const { data, error } = await supabase
        .from('user_profiles')
        .select('id, full_name, avatar_url, email')
        .or(`full_name.ilike.%${opponentSearch}%,email.ilike.%${opponentSearch}%`)
        .limit(5);
      if (error) throw error;
      return data;
    },
    enabled: opponentSearch.length >= 2,
  });

  const createDuelMutation = useMutation({
    mutationFn: async (newDuel) => {
      const { error } = await supabase.from('duels').insert([newDuel]);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["duels"] });
      toast.success("LE DUEL A COMMENCÉ ! 🔥");
      setShowNew(false);
      setStep(1);
      setSelectedOpponent(null);
    },
  });

  const handleCreate = () => {
    createDuelMutation.mutate({
      challenger_id: user.id,
      challenger_name: user.user_metadata?.full_name || user.email,
      challenger_email: user.email,
      opponent_id: selectedOpponent.id,
      opponent_name: selectedOpponent.full_name,
      opponent_email: selectedOpponent.email,
      challenger_kp: 0,
      opponent_kp: 0,
      duel_type: selectedType.id,
      status: "active",
      start_date: new Date().toISOString(),
      end_date: addDays(new Date(), duration).toISOString()
    });
  };

  const activeDuels = duels.filter(d => d.status === "active");
  const finishedDuels = duels.filter(d => d.status !== "active");

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8 pb-32">
      {/* Header Epic */}
      <div className="relative rounded-[2.5rem] bg-slate-950 p-10 overflow-hidden border border-white/5">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-accent/20 blur-[120px] rounded-full" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[10px] font-black uppercase tracking-widest mb-4">
              <Target className="w-3 h-3" /> Zone de Combat
            </div>
            <h1 className="text-5xl font-black text-white italic tracking-tighter uppercase mb-2">Arena</h1>
            <p className="text-slate-400 font-medium">Transforme ton apprentissage en compétition.</p>
          </div>
          <Button onClick={() => setShowNew(!showNew)} className="h-14 px-10 rounded-2xl bg-white text-black hover:bg-accent hover:text-white transition-all font-black uppercase tracking-widest text-xs group shadow-2xl">
            {showNew ? <X className="mr-2" /> : <Plus className="mr-2 group-hover:rotate-90 transition-transform" />}
            {showNew ? "Fermer" : "Nouveau Duel"}
          </Button>
        </div>
      </div>

      {/* Creation Wizard */}
      <AnimatePresence>
        {showNew && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
            className="bg-card border-2 border-accent/20 rounded-[3rem] shadow-2xl overflow-hidden max-w-2xl mx-auto">
            
            <div className="bg-muted/50 p-6 border-b border-border flex justify-between items-center">
              <div className="flex gap-2">
                {[1,2,3].map(i => (
                  <div key={i} className={`h-1.5 w-8 rounded-full transition-all ${step >= i ? "bg-accent" : "bg-border"}`} />
                ))}
              </div>
              <span className="text-[10px] font-black text-muted-foreground uppercase">Étape {step} / 3</span>
            </div>

            <div className="p-10">
              {step === 1 && (
                <div className="space-y-6">
                  <div className="text-center space-y-2 mb-8">
                    <h2 className="text-2xl font-black uppercase italic">Choisis ton arme</h2>
                    <p className="text-sm text-muted-foreground">Sur quel domaine veux-tu défier ton rival ?</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    {DUEL_TYPES.map(t => (
                      <button key={t.id} onClick={() => { setSelectedType(t); setStep(2); }}
                        className="p-6 rounded-3xl border-2 border-border hover:border-accent hover:bg-accent/5 transition-all text-left group">
                        <span className="text-4xl block mb-4 group-hover:scale-110 transition-transform">{t.emoji}</span>
                        <p className="font-black uppercase text-sm">{t.title}</p>
                        <p className="text-[10px] text-muted-foreground font-medium mt-1">{t.desc}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <div className="text-center space-y-2 mb-8">
                    <h2 className="text-2xl font-black uppercase italic">Trouve un adversaire</h2>
                    <p className="text-sm text-muted-foreground">Recherche par nom ou par email.</p>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <Input autoFocus placeholder="Pseudo ou email..." value={opponentSearch} onChange={e => setOpponentSearch(e.target.value)}
                           className="h-14 pl-12 rounded-2xl border-2 focus:border-accent font-bold text-lg" />
                  </div>
                  <div className="space-y-2 min-h-[200px]">
                    {isSearching ? <div className="flex justify-center py-10"><Loader2 className="animate-spin text-accent" /></div> : 
                     usersFound.map(u => (
                      <button key={u.id} onClick={() => { setSelectedOpponent(u); setStep(3); }}
                        className="w-full flex items-center gap-4 p-4 rounded-2xl border border-border hover:border-accent hover:bg-accent/5 transition-all">
                        <UserAvatar user={u} size="md" />
                        <div className="text-left flex-1">
                          <p className="font-bold text-sm uppercase italic">{u.full_name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                        <ChevronRight className="w-5 h-5 text-accent" />
                      </button>
                    ))}
                  </div>
                  <Button variant="ghost" onClick={() => setStep(1)} className="w-full font-black text-xs uppercase">Retour</Button>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-8 text-center">
                   <div className="flex justify-center items-center gap-8 mb-10">
                      <div className="space-y-2">
                        <UserAvatar user={user} size="lg" className="border-4 border-accent shadow-2xl" />
                        <p className="text-xs font-black uppercase">Toi</p>
                      </div>
                      <motion.div animate={{ rotate: [0, 10, -10, 0] }} transition={{ repeat: Infinity, duration: 2 }}>
                        <Swords className="w-12 h-12 text-accent" />
                      </motion.div>
                      <div className="space-y-2">
                        <UserAvatar user={selectedOpponent} size="lg" className="border-4 border-white shadow-2xl" />
                        <p className="text-xs font-black uppercase truncate w-24 mx-auto">{selectedOpponent.full_name}</p>
                      </div>
                   </div>

                   <div className="bg-secondary/20 p-6 rounded-[2rem] border border-border space-y-4">
                      <div className="flex items-center justify-center gap-2 text-accent font-black text-[10px] uppercase tracking-[0.2em]">
                        <Calendar className="w-3 h-3" /> Durée du défi
                      </div>
                      <div className="flex gap-2">
                        {[3, 7, 14, 30].map(d => (
                          <button key={d} onClick={() => setDuration(d)} 
                            className={`flex-1 py-4 rounded-2xl text-xs font-black transition-all border-2 ${duration === d ? 'bg-accent border-accent text-white shadow-lg' : 'bg-background border-transparent text-muted-foreground'}`}>
                            {d} Jours
                          </button>
                        ))}
                      </div>
                   </div>

                   <div className="p-5 bg-accent/5 rounded-2xl border border-accent/20 italic text-sm text-accent font-medium">
                      🚀 Idée : {randomIdea}
                   </div>

                   <div className="flex gap-4">
                      <Button variant="outline" onClick={() => setStep(2)} className="h-14 flex-1 rounded-2xl font-black uppercase text-xs">Retour</Button>
                      <Button onClick={handleCreate} disabled={createDuelMutation.isPending} className="h-14 flex-[2] rounded-2xl bg-accent hover:bg-accent/90 text-white font-black uppercase text-xs shadow-xl">
                        {createDuelMutation.isPending ? <Loader2 className="animate-spin" /> : "CONFIRMER LE DUEL"}
                      </Button>
                   </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Listes */}
      <div className="grid gap-12">
        <section>
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-2xl font-black uppercase italic tracking-tighter">Duels en cours</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-accent/50 to-transparent" />
            <div className="bg-accent/10 text-accent px-3 py-1 rounded-full text-[10px] font-black uppercase">{activeDuels.length}</div>
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1,2].map(i => <div key={i} className="h-64 bg-muted animate-pulse rounded-2xl" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {activeDuels.map(duel => <DuelCard key={duel.id} duel={duel} currentUser={user} />)}
              {activeDuels.length === 0 && !showNew && (
                <div className="col-span-full py-24 text-center border-4 border-dashed border-muted rounded-[3rem] space-y-4">
                  <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto opacity-50">
                    <Swords className="w-8 h-8" />
                  </div>
                  <p className="text-muted-foreground font-black uppercase text-xs tracking-widest">L'arène est calme... trop calme.</p>
                  <Button variant="link" onClick={() => setShowNew(true)} className="text-accent font-black uppercase text-[10px]">Lancer un défi</Button>
                </div>
              )}
            </div>
          )}
        </section>

        {finishedDuels.length > 0 && (
          <section className="opacity-50 grayscale hover:grayscale-0 hover:opacity-100 transition-all">
            <div className="flex items-center gap-4 mb-8">
              <h2 className="text-2xl font-black uppercase italic tracking-tighter text-muted-foreground">Historique</h2>
              <div className="h-px flex-1 bg-border" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {finishedDuels.map(duel => <DuelCard key={duel.id} duel={duel} currentUser={user} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}