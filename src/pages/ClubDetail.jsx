import React, { useState, useEffect } from "react";
import { supabase } from "@/supabase/supabaseClient"; // ✅ AJOUTÉ
import { useAuth } from "@/lib/AuthContext"; // ✅ AJOUTÉ
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users, BookOpen, MessageCircle, ArrowLeft, Send, Crown, Flame, Heart,
  Settings, Shield, Edit, Save, Loader2, X, FileText, Headphones, Play, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useSearchParams, useNavigate } from "react-router-dom"; // ✅ MODIFIÉ
import { createPageUrl } from "@/utils";
import { toast } from "sonner";
import ClubDashboard from "@/components/clubs/ClubDashboard";
import ClubChallenges from "@/components/clubs/ClubChallenges";
import ClubPlaylists from "@/components/clubs/ClubPlaylists";
import ClubMembers from "@/components/clubs/ClubMembers";
import ClubChat from "@/components/clubs/ClubChat";

const CLUBS_INFO = {
  "entrepreneurs": {
    emoji: "🚀", name: "Entrepreneurs", category: "business",
    description: "Un espace dédié aux entrepreneurs.",
    longDescription: "Ce club est le point de rencontre des esprits entrepreneuriaux. Chaque semaine, nous partageons des lectures inspirantes, des podcasts de référence, et des retours d'expérience.",
    members: 1240, kp_total: 128000,
    cover: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80",
    pinned_book: "Zero to One — Peter Thiel",
    challenges: [], top_members: [
      { name: "Karim B.", kp: 5420, streak: 31, photo: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=80&h=80&fit=crop&crop=face" },
      { name: "Marie D.", kp: 4980, streak: 42, photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&h=80&fit=crop&crop=face" },
      { name: "Lucas M.", kp: 3800, streak: 15, photo: null },
    ],
    recent_reads: ["Atomic Habits", "The Lean Startup", "Zero to One", "Thinking Fast and Slow"],
  },
  "philosophie": {
    emoji: "🧘", name: "Philosophie", category: "philosophie",
    description: "Socrate, Nietzsche, Spinoza — plongez dans les profondeurs de la pensée humaine.",
    longDescription: "Un espace pour les amoureux de la philosophie. Partagez vos réflexions sur les grands textes, débattez d'idées, et explorez ensemble les grandes questions de l'existence.",
    members: 890, kp_total: 95000,
    cover: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80",
    pinned_book: "Ainsi parlait Zarathoustra — Nietzsche",
    challenges: [], top_members: [
      { name: "Marie D.", kp: 5420, streak: 42, photo: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=80&h=80&fit=crop&crop=face" },
      { name: "Sophie L.", kp: 4210, streak: 28, photo: null },
    ],
    recent_reads: ["La République — Platon", "L'Éthique — Spinoza", "Méditations — Descartes"],
  },
};

const DEFAULT_CLUB = {
  emoji: "📚", name: "Club", members: 100, kp_total: 10000,
  cover: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80",
  challenges: [], top_members: [], recent_reads: [],
};

const CONTENT_TYPE_ICONS = {
  book: { Icon: BookOpen, color: "text-green-500", label: "Livres" },
  podcast: { Icon: Headphones, color: "text-purple-500", label: "Podcasts" },
  video: { Icon: Play, color: "text-red-500", label: "Vidéos" },
  article: { Icon: FileText, color: "text-blue-500", label: "Articles" },
};

function AdminPanel({ club }) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: club.name || "",
    description: club.description || "",
    rules: club.rules || "",
    welcome_message: club.welcome_message || "",
    pinned_book: club.pinned_book || "",
  });
  const qc = useQueryClient();
  const navigate = useNavigate();

  const updateMutation = useMutation({
    mutationFn: async (updatedData) => {
      const { error } = await supabase.from('clubs').update(updatedData).eq('id', club.id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["club", club.id] });
      setEditing(false);
      toast.success("Club mis à jour !");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('clubs').delete().eq('id', club.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Club supprimé.");
      navigate("/Clubs");
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
        <Shield className="w-4 h-4 text-yellow-600" />
        <p className="text-sm font-semibold text-yellow-700">Vous êtes administrateur de ce club</p>
      </div>

      <div className="bg-card border border-border rounded-2xl p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold flex items-center gap-2"><Edit className="w-4 h-4 text-accent" /> Informations</h3>
          {!editing && <Button size="sm" variant="outline" onClick={() => setEditing(true)}>Modifier</Button>}
        </div>
        {editing ? (
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">Nom du club</label>
              <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div>
              <label className="text-xs font-semibold text-muted-foreground uppercase mb-1 block">Description</label>
              <Input value={form.description} onChange={e => setForm({...form, description: e.target.value})} />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setEditing(false)} className="flex-1">Annuler</Button>
              <Button size="sm" onClick={() => updateMutation.mutate(form)} disabled={updateMutation.isPending} className="flex-1">
                {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enregistrer"}
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2 text-sm text-muted-foreground">
            <p><span className="font-medium text-foreground">Nom :</span> {club.name}</p>
            <p><span className="font-medium text-foreground">Description :</span> {club.description}</p>
          </div>
        )}
      </div>

      <div className="bg-destructive/5 border border-destructive/20 rounded-2xl p-5">
        <h3 className="font-semibold text-destructive mb-2 flex items-center gap-2"><Trash2 className="w-4 h-4" /> Zone dangereuse</h3>
        <Button variant="destructive" size="sm" onClick={() => confirm("Supprimer ?") && deleteMutation.mutate()}>
          Supprimer le club
        </Button>
      </div>
    </div>
  );
}

export default function ClubDetail() {
  const [searchParams] = useSearchParams();
  const clubId = searchParams.get("id");
  const { user } = useAuth();
  const qc = useQueryClient();
  const [activeTab, setActiveTab] = useState("accueil");

  // ✅ Chargement des données du club
  const { data: dbClub, isLoading: loadingClub } = useQuery({
    queryKey: ["club", clubId],
    queryFn: async () => {
      const { data, error } = await supabase.from('clubs').select('*').eq('id', clubId).single();
      if (error) throw error;
      return data;
    },
    enabled: !!clubId,
  });

  // ✅ Vérification si l'utilisateur est membre
  const { data: myMembership } = useQuery({
    queryKey: ["my-membership", clubId, user?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('club_members')
        .select('*')
        .eq('club_id', clubId)
        .eq('user_id', user.id)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!clubId && !!user?.id,
  });

  // ✅ Liste de tous les membres pour l'affichage
  const { data: allClubMembers = [] } = useQuery({
    queryKey: ["club-members", clubId],
    queryFn: async () => {
      const { data, error } = await supabase.from('club_members').select('*').eq('club_id', clubId);
      if (error) throw error;
      return data;
    },
    enabled: !!clubId,
  });

  const joinMutation = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from('club_members').insert([{
        club_id: clubId,
        user_id: user.id,
        role: 'member',
        user_display_name: user.user_metadata?.display_name || user.email
      }]);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["my-membership", clubId] });
      toast.success("Bienvenue dans le club !");
    },
  });

  if (loadingClub) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-accent" /></div>;
  if (!dbClub) return <div className="text-center py-20">Club introuvable.</div>;

  const isAdmin = myMembership?.role === "admin";
  const isModerator = myMembership?.role === "moderateur";
  const isMember = !!myMembership;

  const tabs = [
    { id: "accueil", label: "🏠 Accueil" },
    { id: "chat", label: "💬 Discussion" },
    { id: "membres", label: "👥 Membres" },
    { id: "defis", label: "🏆 Défis" },
    { id: "playlists", label: "🎵 Playlists" },
    ...(isAdmin ? [{ id: "gerer", label: "⚙️ Gérer" }] : []),
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      {/* Retour */}
      <Link to="/Clubs">
        <Button variant="ghost" size="sm" className="gap-2">
          <ArrowLeft className="w-4 h-4" /> Tous les clubs
        </Button>
      </Link>

      {/* Header avec Cover */}
      <div className="relative rounded-2xl overflow-hidden h-56 md:h-64 shadow-2xl">
        <img src={dbClub.cover_url || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80"} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
        <div className="absolute bottom-5 left-6 right-6 flex items-end justify-between">
          <div className="flex items-center gap-4 text-white">
            <span className="text-5xl drop-shadow-lg">{dbClub.emoji || "🚀"}</span>
            <div>
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <h1 className="font-heading text-2xl md:text-3xl font-bold">{dbClub.name}</h1>
                {isAdmin && <span className="text-[10px] bg-yellow-500 text-white px-2 py-0.5 rounded-full font-bold flex items-center gap-1"><Shield className="w-2.5 h-2.5" /> Admin</span>}
              </div>
              <p className="opacity-80 text-sm">{allClubMembers.length} membres · {dbClub.kp_total || 0} KP collectifs</p>
            </div>
          </div>
          {!isMember ? (
            <Button onClick={() => joinMutation.mutate()} disabled={joinMutation.isPending} className="bg-accent hover:bg-accent/90">
              {joinMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "+ Rejoindre"}
            </Button>
          ) : (
            <span className="bg-white/20 border border-white/30 px-3 py-1.5 rounded-lg text-white text-xs font-medium backdrop-blur-md">✓ Membre</span>
          )}
        </div>
      </div>

      {/* Section À Propos (Récupérée de ton original) */}
      <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
        <p className="text-sm text-muted-foreground leading-relaxed">{dbClub.description}</p>
        
        {/* Badges Thèmes & Types */}
        <div className="flex flex-wrap gap-1.5 mt-3">
          {dbClub.content_types?.map(ct => (
            <span key={ct} className="inline-flex items-center gap-1.5 text-xs bg-secondary px-2.5 py-1 rounded-full capitalize">
              {ct}
            </span>
          ))}
          {dbClub.themes?.map(t => (
            <span key={t} className="text-xs bg-accent/10 text-accent px-2.5 py-1 rounded-full">{t}</span>
          ))}
        </div>

        {/* Règles */}
        {dbClub.rules && (
          <div className="mt-3 pt-3 border-t border-border">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-1">📜 Règles</p>
            <p className="text-sm text-muted-foreground whitespace-pre-line">{dbClub.rules}</p>
          </div>
        )}
      </div>

      {/* Navigation des Onglets */}
      <div className="flex gap-1 bg-secondary p-1 rounded-xl overflow-x-auto scrollbar-hide">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setActiveTab(t.id)}
            className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${activeTab === t.id ? "bg-card shadow text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Contenu Dynamique */}
      <div className="mt-6">
        {activeTab === "accueil" && <ClubDashboard club={dbClub} myMembership={myMembership} />}
        {activeTab === "chat" && <ClubChat clubId={clubId} isMember={isMember} />}
        {activeTab === "membres" && <ClubMembers members={allClubMembers} isAdmin={isAdmin} isModerator={isModerator} />}
        {activeTab === "defis" && <ClubChallenges club={dbClub} isMember={isMember} canCreate={isAdmin || isModerator} />}
        {activeTab === "playlists" && <ClubPlaylists club={dbClub} isMember={isMember} />}
        {activeTab === "gerer" && isAdmin && <AdminPanel club={dbClub} />}
      </div>
    </div>
  );
}