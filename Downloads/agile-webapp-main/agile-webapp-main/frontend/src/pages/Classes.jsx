import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={onClose}>
      <div style={{ background: '#fff', borderRadius: 14, padding: 28, width: '100%', maxWidth: 460, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{ border: 'none', background: '#f1f5f9', borderRadius: 6, cursor: 'pointer', padding: '6px 10px', fontSize: 16, color: '#64748b' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{label}</label>
      <input {...props} style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', transition: 'border-color 0.15s', boxSizing: 'border-box', fontFamily: 'inherit' }}
        onFocus={e => e.target.style.borderColor = '#3b82f6'}
        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
      />
    </div>
  );
}

const NIVEAUX = ['1ère Année', '2ème Année', '3ème Année', 'Licence', 'Master 1', 'Master 2'];

export default function Classes() {
  const { API } = useAuth();
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selectedClasse, setSelectedClasse] = useState(null);
  const [groupes, setGroupes] = useState([]);
  const [classForm, setClassForm] = useState({ nom: '', annee: '2025-2026', niveau: '', specialite: '' });
  const [groupeForm, setGroupeForm] = useState({ nom: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    API.get('/classes').then(r => setClasses(r.data)).finally(() => setLoading(false));
  }, [API]);

  useEffect(() => { load(); }, [load]);

  const loadGroupes = async (classeId) => {
    const r = await API.get(`/classes/${classeId}/groupes`);
    setGroupes(r.data);
  };

  const openClasse = async (classe) => {
    setSelectedClasse(classe);
    await loadGroupes(classe.id);
    setModal('detail');
  };

  const handleCreateClasse = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/classes', classForm);
      setSuccess('Classe créée avec succès !');
      setModal(null);
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création');
    }
  };

  const handleCreateGroupe = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post(`/classes/${selectedClasse.id}/groupes`, groupeForm);
      setGroupeForm({ nom: '' });
      await loadGroupes(selectedClasse.id);
      load();
      setSuccess('Groupe créé !');
      setTimeout(() => setSuccess(''), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création du groupe');
    }
  };

  const niveauColor = (niveau) => {
    const map = { '1ère Année': '#dbeafe', '2ème Année': '#dcfce7', '3ème Année': '#fef3c7', 'Licence': '#ede9fe', 'Master 1': '#fee2e2', 'Master 2': '#ffedd5' };
    return map[niveau] || '#f1f5f9';
  };
  const niveauText = (niveau) => {
    const map = { '1ère Année': '#1d4ed8', '2ème Année': '#15803d', '3ème Année': '#b45309', 'Licence': '#7c3aed', 'Master 1': '#dc2626', 'Master 2': '#c2410c' };
    return map[niveau] || '#475569';
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', margin: 0 }}>Classes & Groupes</h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '3px 0 0' }}>{classes.length} classe(s) configurée(s)</p>
        </div>
        <button onClick={() => { setClassForm({ nom: '', annee: '2025-2026', niveau: '', specialite: '' }); setError(''); setModal('add-classe'); }} style={{
          padding: '9px 18px', borderRadius: 8, border: 'none',
          background: 'linear-gradient(135deg, #9333ea, #7c3aed)', color: '#fff',
          fontSize: 13.5, fontWeight: 600, cursor: 'pointer'
        }}>
          ➕ Créer une classe
        </button>
      </div>

      {success && (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, padding: '10px 16px', marginBottom: 16, color: '#16a34a', fontSize: 13 }}>
          ✓ {success}
        </div>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#94a3b8' }}>Chargement...</div>
      ) : classes.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#94a3b8' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏫</div>
          <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>Aucune classe</div>
          <div style={{ fontSize: 13 }}>Créez votre première classe pour commencer.</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
          {classes.map(c => (
            <div key={c.id}
              onClick={() => openClasse(c)}
              style={{
                background: '#fff', borderRadius: 12, padding: 20,
                boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9',
                cursor: 'pointer', transition: 'box-shadow 0.15s, transform 0.15s'
              }}
              onMouseOver={e => { e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.12)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseOut={e => { e.currentTarget.style.boxShadow = '0 1px 3px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: '#0f172a' }}>{c.nom}</div>
                <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, background: niveauColor(c.niveau), color: niveauText(c.niveau) }}>
                  {c.niveau}
                </span>
              </div>
              {c.specialite && <div style={{ fontSize: 13, color: '#64748b', marginBottom: 12 }}>{c.specialite}</div>}
              <div style={{ fontSize: 12, color: '#94a3b8', marginBottom: 12 }}>Année : {c.annee}</div>
              <div style={{ display: 'flex', gap: 12, borderTop: '1px solid #f1f5f9', paddingTop: 12, marginTop: 4 }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#7c3aed' }}>{c.nb_groupes}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Groupe(s)</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, color: '#16a34a' }}>{c.nb_etudiants}</div>
                  <div style={{ fontSize: 11, color: '#94a3b8' }}>Étudiant(s)</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ADD CLASSE MODAL */}
      {modal === 'add-classe' && (
        <Modal title="Créer une classe" onClose={() => setModal(null)}>
          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', marginBottom: 14, color: '#dc2626', fontSize: 13 }}>{error}</div>}
          <form onSubmit={handleCreateClasse}>
            <Field label="Nom de la classe *" required value={classForm.nom} onChange={e => setClassForm(f => ({ ...f, nom: e.target.value }))} placeholder="ex: GI-1A, GM-2B" />
            <Field label="Année scolaire *" required value={classForm.annee} onChange={e => setClassForm(f => ({ ...f, annee: e.target.value }))} placeholder="ex: 2025-2026" />
            <div style={{ marginBottom: 14 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Niveau *</label>
              <select required value={classForm.niveau} onChange={e => setClassForm(f => ({ ...f, niveau: e.target.value }))} style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', boxSizing: 'border-box', background: '#fff' }}>
                <option value="">— Sélectionner un niveau —</option>
                {NIVEAUX.map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <Field label="Spécialité" value={classForm.specialite} onChange={e => setClassForm(f => ({ ...f, specialite: e.target.value }))} placeholder="ex: Génie Informatique" />
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button type="button" onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
              <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #9333ea, #7c3aed)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Créer</button>
            </div>
          </form>
        </Modal>
      )}

      {/* DETAIL MODAL with groups */}
      {modal === 'detail' && selectedClasse && (
        <Modal title={`${selectedClasse.nom} — ${selectedClasse.specialite || selectedClasse.niveau}`} onClose={() => setModal(null)}>
          {success && <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, padding: '8px 12px', marginBottom: 14, color: '#16a34a', fontSize: 13 }}>✓ {success}</div>}
          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', marginBottom: 14, color: '#dc2626', fontSize: 13 }}>{error}</div>}

          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>Groupes existants</div>
            {groupes.length === 0 ? (
              <p style={{ fontSize: 13, color: '#94a3b8', fontStyle: 'italic' }}>Aucun groupe pour cette classe.</p>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {groupes.map(g => (
                  <div key={g.id} style={{ padding: '8px 14px', background: '#ede9fe', borderRadius: 8, fontSize: 13, fontWeight: 600, color: '#7c3aed' }}>
                    {g.nom} <span style={{ fontWeight: 400, color: '#94a3b8' }}>({g.nb_etudiants} étudiants)</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>Ajouter un groupe</div>
            <form onSubmit={handleCreateGroupe} style={{ display: 'flex', gap: 10 }}>
              <input
                required value={groupeForm.nom}
                onChange={e => setGroupeForm({ nom: e.target.value })}
                placeholder="ex: Groupe A, Groupe B"
                style={{ flex: 1, padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', fontFamily: 'inherit' }}
              />
              <button type="submit" style={{ padding: '9px 18px', borderRadius: 8, border: 'none', background: '#7c3aed', color: '#fff', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>
                Ajouter
              </button>
            </form>
          </div>
        </Modal>
      )}
    </div>
  );
}
