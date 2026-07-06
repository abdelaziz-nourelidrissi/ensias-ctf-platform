import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100 }} onClick={onClose}>
      <div style={{ background: '#fff', borderRadius: 14, padding: 28, width: '100%', maxWidth: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{ border: 'none', background: '#f1f5f9', borderRadius: 6, cursor: 'pointer', padding: '6px 10px', fontSize: 16, color: '#64748b' }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Field({ label, children, ...props }) {
  if (children) return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{label}</label>
      {children}
    </div>
  );
  return (
    <div style={{ marginBottom: 14 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>{label}</label>
      <input {...props} style={{
        width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb',
        fontSize: 13.5, outline: 'none', transition: 'border-color 0.15s',
        boxSizing: 'border-box', fontFamily: 'inherit'
      }}
        onFocus={e => e.target.style.borderColor = '#3b82f6'}
        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
      />
    </div>
  );
}

const SELECT_STYLE = {
  width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb',
  fontSize: 13.5, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', background: '#fff'
};

export default function Etudiants() {
  const { API } = useAuth();
  const [etudiants, setEtudiants] = useState([]);
  const [classes, setClasses] = useState([]);
  const [groupes, setGroupes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [selected, setSelected] = useState(null);
  const [form, setForm] = useState({});
  const [affectForm, setAffectForm] = useState({ classe_id: '', groupe_id: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const [e, c] = await Promise.all([API.get('/etudiants'), API.get('/classes')]);
    setEtudiants(e.data);
    setClasses(c.data);
    setLoading(false);
  }, [API]);

  useEffect(() => { load(); }, [load]);

  const loadGroupes = async (classeId) => {
    if (!classeId) { setGroupes([]); return; }
    const r = await API.get(`/classes/${classeId}/groupes`);
    setGroupes(r.data);
  };

  const openAdd = () => {
    setForm({ nom: '', prenom: '', email: '', cne: '', date_naissance: '', mot_de_passe: '' });
    setError('');
    setModal('add');
  };

  const openEdit = (et) => {
    setSelected(et);
    setForm({ nom: et.nom, prenom: et.prenom, email: et.email, cne: et.cne, date_naissance: et.date_naissance || '' });
    setError('');
    setModal('edit');
  };

  const openAffect = (et) => {
    setSelected(et);
    setAffectForm({ classe_id: '', groupe_id: '' });
    setGroupes([]);
    setError('');
    setModal('affect');
  };

  const openDelete = (et) => {
    setSelected(et);
    setModal('delete');
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/etudiants', form);
      setSuccess('Étudiant créé avec succès !');
      setModal(null);
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création');
    }
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.put(`/etudiants/${selected.id}`, form);
      setSuccess('Étudiant modifié avec succès !');
      setModal(null);
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la modification');
    }
  };

  const handleDelete = async () => {
    try {
      await API.delete(`/etudiants/${selected.id}`);
      setSuccess('Étudiant supprimé avec succès !');
      setModal(null);
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la suppression');
    }
  };

  const handleAffect = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.put(`/etudiants/${selected.id}/groupe`, { groupe_id: affectForm.groupe_id });
      setSuccess('Groupe affecté avec succès !');
      setModal(null);
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'affectation');
    }
  };

  const filtered = etudiants.filter(e =>
    `${e.nom} ${e.prenom} ${e.email} ${e.cne} ${e.classe_nom || ''} ${e.groupe_nom || ''}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', margin: 0 }}>Étudiants</h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '3px 0 0' }}>{etudiants.filter(e => e.actif).length} étudiant(s) actif(s)</p>
        </div>
        <button onClick={openAdd} style={{
          padding: '9px 18px', borderRadius: 8, border: 'none',
          background: 'linear-gradient(135deg, #16a34a, #15803d)', color: '#fff',
          fontSize: 13.5, fontWeight: 600, cursor: 'pointer'
        }}>
          ➕ Ajouter un étudiant
        </button>
      </div>

      {success && (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, padding: '10px 16px', marginBottom: 16, color: '#16a34a', fontSize: 13 }}>
          ✓ {success}
        </div>
      )}

      <div style={{ marginBottom: 16, position: 'relative' }}>
        <input
          placeholder="Rechercher par nom, CNE, classe..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', background: '#fff', boxSizing: 'border-box' }}
        />
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>🔍</span>
      </div>

      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Étudiant','CNE','Email','Classe / Groupe','Actions'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Chargement...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Aucun étudiant trouvé</td></tr>
            ) : filtered.map(et => (
              <tr key={et.id} style={{ borderBottom: '1px solid #f1f5f9' }}
                onMouseOver={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseOut={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#dcfce7', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, color: '#16a34a', flexShrink: 0 }}>
                      {et.prenom?.[0]}{et.nom?.[0]}
                    </div>
                    <span style={{ fontWeight: 600 }}>{et.prenom} {et.nom}</span>
                  </div>
                </td>
                <td style={{ padding: '14px 16px', color: '#475569', fontFamily: 'monospace' }}>{et.cne}</td>
                <td style={{ padding: '14px 16px', color: '#475569' }}>{et.email}</td>
                <td style={{ padding: '14px 16px' }}>
                  {et.classe_nom ? (
                    <span style={{ fontSize: 12, fontWeight: 600, padding: '3px 10px', borderRadius: 20, background: '#ede9fe', color: '#7c3aed' }}>
                      {et.classe_nom} — {et.groupe_nom}
                    </span>
                  ) : (
                    <span style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>Non affecté</span>
                  )}
                </td>
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={() => openAffect(et)} title="Affecter un groupe" style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontSize: 13 }}>👥</button>
                    <button onClick={() => openEdit(et)} title="Modifier" style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #e2e8f0', background: '#fff', cursor: 'pointer', fontSize: 13 }}>✏️</button>
                    <button onClick={() => openDelete(et)} title="Supprimer" style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #fecaca', background: '#fef2f2', cursor: 'pointer', fontSize: 13 }}>🗑️</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ADD MODAL */}
      {modal === 'add' && (
        <Modal title="Ajouter un étudiant" onClose={() => setModal(null)}>
          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', marginBottom: 14, color: '#dc2626', fontSize: 13 }}>{error}</div>}
          <form onSubmit={handleAdd}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Field label="Prénom *" required value={form.prenom} onChange={e => setForm(f => ({ ...f, prenom: e.target.value }))} placeholder="Mohammed" />
              <Field label="Nom *" required value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="Alaoui" />
            </div>
            <Field label="Email *" type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="m.alaoui@student.ma" />
            <Field label="CNE *" required value={form.cne} onChange={e => setForm(f => ({ ...f, cne: e.target.value }))} placeholder="ex: Z123456789" />
            <Field label="Date de naissance" type="date" value={form.date_naissance} onChange={e => setForm(f => ({ ...f, date_naissance: e.target.value }))} />
            <Field label="Mot de passe (par défaut : CNE)" type="password" value={form.mot_de_passe} onChange={e => setForm(f => ({ ...f, mot_de_passe: e.target.value }))} placeholder="Laisser vide = utilise le CNE" />
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button type="button" onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
              <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #16a34a, #15803d)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Créer</button>
            </div>
          </form>
        </Modal>
      )}

      {/* EDIT MODAL */}
      {modal === 'edit' && (
        <Modal title={`Modifier — ${selected?.prenom} ${selected?.nom}`} onClose={() => setModal(null)}>
          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', marginBottom: 14, color: '#dc2626', fontSize: 13 }}>{error}</div>}
          <form onSubmit={handleEdit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Field label="Prénom *" required value={form.prenom} onChange={e => setForm(f => ({ ...f, prenom: e.target.value }))} />
              <Field label="Nom *" required value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} />
            </div>
            <Field label="Email *" type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
            <Field label="CNE *" required value={form.cne} onChange={e => setForm(f => ({ ...f, cne: e.target.value }))} />
            <Field label="Date de naissance" type="date" value={form.date_naissance} onChange={e => setForm(f => ({ ...f, date_naissance: e.target.value }))} />
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button type="button" onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
              <button type="submit" style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #f59e0b, #d97706)', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Enregistrer</button>
            </div>
          </form>
        </Modal>
      )}

      {/* AFFECT MODAL */}
      {modal === 'affect' && (
        <Modal title={`Affecter un groupe — ${selected?.prenom} ${selected?.nom}`} onClose={() => setModal(null)}>
          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', marginBottom: 14, color: '#dc2626', fontSize: 13 }}>{error}</div>}
          <form onSubmit={handleAffect}>
            <Field label="Classe">
              <select value={affectForm.classe_id} onChange={e => { setAffectForm(f => ({ ...f, classe_id: e.target.value, groupe_id: '' })); loadGroupes(e.target.value); }} style={SELECT_STYLE}>
                <option value="">— Sélectionner une classe —</option>
                {classes.map(c => <option key={c.id} value={c.id}>{c.nom} ({c.annee})</option>)}
              </select>
            </Field>
            <Field label="Groupe">
              <select value={affectForm.groupe_id} onChange={e => setAffectForm(f => ({ ...f, groupe_id: e.target.value }))} required style={SELECT_STYLE} disabled={!affectForm.classe_id}>
                <option value="">— Sélectionner un groupe —</option>
                {groupes.map(g => <option key={g.id} value={g.id}>{g.nom} ({g.nb_etudiants} étudiants)</option>)}
              </select>
            </Field>
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button type="button" onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
              <button type="submit" disabled={!affectForm.groupe_id} style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: affectForm.groupe_id ? 'linear-gradient(135deg, #7c3aed, #6d28d9)' : '#e5e7eb', color: '#fff', fontSize: 14, fontWeight: 600, cursor: affectForm.groupe_id ? 'pointer' : 'not-allowed' }}>Affecter</button>
            </div>
          </form>
        </Modal>
      )}

      {/* DELETE MODAL */}
      {modal === 'delete' && (
        <Modal title="Confirmer la suppression" onClose={() => setModal(null)}>
          <p style={{ color: '#374151', fontSize: 14, margin: '0 0 20px' }}>
            Êtes-vous sûr de vouloir supprimer <strong>{selected?.prenom} {selected?.nom}</strong> ?
            Cette action est irréversible.
          </p>
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={() => setModal(null)} style={{ flex: 1, padding: '10px', borderRadius: 8, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer' }}>Annuler</button>
            <button onClick={handleDelete} style={{ flex: 1, padding: '10px', borderRadius: 8, border: 'none', background: '#dc2626', color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Supprimer</button>
          </div>
        </Modal>
      )}
    </div>
  );
}
