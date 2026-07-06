import React, { useEffect, useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const PLACEHOLDER_NOTICE = (
  <div style={{
    background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8,
    padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#92400e'
  }}>
    ⚠️ <strong>Note Sprint 1 :</strong> Les données de notes et bulletins seront disponibles au Sprint 2.
    Des données illustratives marocaines sont affichées ici à titre d'exemple.
  </div>
);

const PLACEHOLDER_NOTES = [
  { matiere: 'Analyse Mathématique',           tp: 14.5, projet: null, controle: 13.0, examen: 12.5, moyenne: 13.2 },
  { matiere: 'Algorithmique et Programmation', tp: 16.0, projet: 15.5, controle: 14.0, examen: 15.0, moyenne: 15.1 },
  { matiere: 'Physique Générale',              tp: 12.0, projet: null, controle: 11.5, examen: 13.0, moyenne: 12.2 },
];

function StatCard({ label, value, color, icon }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 12, padding: '20px 24px',
      boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9',
      display: 'flex', alignItems: 'center', gap: 16
    }}>
      <div style={{
        width: 48, height: 48, borderRadius: 12,
        background: `${color}18`, display: 'flex', alignItems: 'center',
        justifyContent: 'center', fontSize: 22, flexShrink: 0
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 700, color: '#0f172a' }}>{value}</div>
        <div style={{ fontSize: 13, color: '#64748b', marginTop: 2 }}>{label}</div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, API } = useAuth();
  const [stats, setStats] = useState({ nb_enseignants: 0, nb_etudiants: 0, nb_classes: 0, nb_matieres: 0 });

  useEffect(() => {
    API.get('/stats').then(r => setStats(r.data)).catch(() => {});
  }, [API]);

  const isAdmin = user?.role === 'administrateur';
  const isEnseignant = user?.role === 'enseignant';
  const isEleve = user?.role === 'eleve';

  return (
    <div>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', margin: 0 }}>
          Bonjour, {user?.prenom} 👋
        </h1>
        <p style={{ fontSize: 14, color: '#64748b', margin: '4px 0 0' }}>
          {new Date().toLocaleDateString('fr-MA', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* ADMIN VIEW */}
      {isAdmin && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 28 }}>
            <StatCard label="Enseignants" value={stats.nb_enseignants} color="#2563eb" icon="👨‍🏫" />
            <StatCard label="Étudiants" value={stats.nb_etudiants} color="#16a34a" icon="👨‍🎓" />
            <StatCard label="Classes" value={stats.nb_classes} color="#9333ea" icon="🏫" />
            <StatCard label="Matières" value={stats.nb_matieres} color="#ea580c" icon="📚" />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 24 }}>
            {/* Quick actions */}
            <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9' }}>
              <h2 style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', margin: '0 0 16px' }}>Accès rapides</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {[
                  { to: '/enseignants', label: 'Ajouter un enseignant', icon: '➕', color: '#2563eb' },
                  { to: '/etudiants',   label: 'Ajouter un étudiant',   icon: '➕', color: '#16a34a' },
                  { to: '/classes',     label: 'Créer une classe',      icon: '➕', color: '#9333ea' },
                  { to: '/matieres',    label: 'Ajouter une matière',   icon: '➕', color: '#ea580c' },
                ].map(item => (
                  <Link key={item.to} to={item.to} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 14px', borderRadius: 8, textDecoration: 'none',
                    background: '#f8fafc', border: '1px solid #e2e8f0',
                    color: '#374151', fontSize: 13.5, fontWeight: 500,
                    transition: 'background 0.15s'
                  }}
                    onMouseOver={e => e.currentTarget.style.background = '#e0f2fe'}
                    onMouseOut={e => e.currentTarget.style.background = '#f8fafc'}
                  >
                    <span style={{ fontSize: 16 }}>{item.icon}</span>
                    {item.label}
                  </Link>
                ))}
              </div>
            </div>

            {/* Sprint 2 preview placeholder */}
            <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px dashed #cbd5e1' }}>
              <h2 style={{ fontSize: 15, fontWeight: 600, color: '#0f172a', margin: '0 0 4px' }}>Fonctionnalités à venir</h2>
              <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 16px' }}>Disponibles au Sprint 2</p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  'Planification des matières par semestre',
                  'Saisie des notes (TPs, Projets, Contrôles, Examens)',
                  'Calcul automatique des moyennes',
                  'Consultation des bulletins',
                  'Historique des notes par semestre',
                ].map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#94a3b8', fontSize: 13 }}>
                    <span>🔒</span> {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* TEACHER VIEW */}
      {isEnseignant && (
        <>
          {PLACEHOLDER_NOTICE}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', marginBottom: 20 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 4px' }}>Mes classes (Sprint 2)</h2>
            <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 16px' }}>
              La planification des matières sera disponible au Sprint 2. Voici un aperçu illustratif :
            </p>
            {[
              { classe: 'GI-1A', groupe: 'Groupe A', matiere: 'Algorithmique et Programmation', semestre: 'S1' },
              { classe: 'GI-2A', groupe: 'Groupe B', matiere: 'Bases de Données', semestre: 'S2' },
            ].map((row, i) => (
              <div key={i} style={{
                display: 'flex', gap: 12, alignItems: 'center',
                padding: '10px 14px', background: '#f8fafc', borderRadius: 8, marginBottom: 8
              }}>
                <span style={{ fontSize: 20 }}>📚</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14 }}>{row.matiere}</div>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{row.classe} — {row.groupe} · {row.semestre}</div>
                </div>
                <span style={{
                  marginLeft: 'auto', fontSize: 11, fontWeight: 600,
                  padding: '3px 8px', borderRadius: 20, background: '#dbeafe', color: '#1d4ed8'
                }}>Aperçu</span>
              </div>
            ))}
          </div>
        </>
      )}

      {/* STUDENT VIEW */}
      {isEleve && (
        <>
          {PLACEHOLDER_NOTICE}
          <div style={{ background: '#fff', borderRadius: 12, padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', marginBottom: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div>
                <h2 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>Aperçu de mes notes — S1 (illustratif)</h2>
                <p style={{ fontSize: 12, color: '#94a3b8', margin: '2px 0 0' }}>
                  La saisie des notes réelles sera disponible au Sprint 2
                </p>
              </div>
              <span style={{
                fontSize: 13, fontWeight: 700, padding: '6px 14px',
                borderRadius: 8, background: '#dcfce7', color: '#16a34a'
              }}>
                Moy. générale : 13.5 / 20
              </span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  {['Matière','TP','Projet','Contrôle','Examen','Moyenne'].map(h => (
                    <th key={h} style={{ padding: '8px 12px', textAlign: 'left', color: '#64748b', fontWeight: 600, fontSize: 12 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PLACEHOLDER_NOTES.map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '10px 12px', fontWeight: 500 }}>{row.matiere}</td>
                    <td style={{ padding: '10px 12px', color: '#374151' }}>{row.tp ?? '—'}</td>
                    <td style={{ padding: '10px 12px', color: '#374151' }}>{row.projet ?? '—'}</td>
                    <td style={{ padding: '10px 12px', color: '#374151' }}>{row.controle ?? '—'}</td>
                    <td style={{ padding: '10px 12px', color: '#374151' }}>{row.examen ?? '—'}</td>
                    <td style={{ padding: '10px 12px' }}>
                      <span style={{
                        fontWeight: 700, fontSize: 13,
                        color: row.moyenne >= 10 ? '#16a34a' : '#dc2626'
                      }}>{row.moyenne}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
