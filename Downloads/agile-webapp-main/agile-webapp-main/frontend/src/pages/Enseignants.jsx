import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

function Modal({ title, onClose, children }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
    }} onClick={onClose}>
      <div style={{
        background: '#fff', borderRadius: 14, padding: 28, width: '100%', maxWidth: 500,
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto'
      }} onClick={e => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{
            border: 'none', background: '#f1f5f9', borderRadius: 6, cursor: 'pointer',
            padding: '6px 10px', fontSize: 16, color: '#64748b'
          }}>✕</button>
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
      <input {...props} style={{
        width: '100%', padding: '9px 12px', borderRadius: 8,
        border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none',
        transition: 'border-color 0.15s', boxSizing: 'border-box', fontFamily: 'inherit',
        ...props.style
      }}
        onFocus={e => e.target.style.borderColor = '#3b82f6'}
        onBlur={e => e.target.style.borderColor = '#e5e7eb'}
      />
    </div>
  );
}

export default function Enseignants() {
  const { API } = useAuth();
  const [enseignants, setEnseignants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    API.get('/enseignants').then(r => setEnseignants(r.data)).finally(() => setLoading(false));
  }, [API]);

  useEffect(() => { load(); }, [load]);

  const openAdd = () => {
    setForm({ nom: '', prenom: '', email: '', mot_de_passe: '', specialite: '', telephone: '' });
    setError('');
    setModal('add');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/enseignants', form);
      setSuccess('Enseignant créé avec succès !');
      setModal(null);
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création');
    }
  };

  const filtered = enseignants.filter(e =>
    `${e.nom} ${e.prenom} ${e.email} ${e.specialite}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', margin: 0 }}>Enseignants</h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '3px 0 0' }}>{enseignants.length} enseignant(s) enregistré(s)</p>
        </div>
        <button onClick={openAdd} style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '9px 18px', borderRadius: 8, border: 'none',
          background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', color: '#fff',
          fontSize: 13.5, fontWeight: 600, cursor: 'pointer'
        }}>
          ➕ Ajouter un enseignant
        </button>
      </div>

      {success && (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, padding: '10px 16px', marginBottom: 16, color: '#16a34a', fontSize: 13 }}>
          ✓ {success}
        </div>
      )}

      {/* Search */}
      <div style={{ marginBottom: 16, position: 'relative' }}>
        <input
          placeholder="Rechercher un enseignant..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{
            width: '100%', padding: '9px 12px 9px 36px', borderRadius: 8,
            border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none',
            background: '#fff', boxSizing: 'border-box'
          }}
        />
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>🔍</span>
      </div>

      {/* Table */}
      <div style={{ background: '#fff', borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13.5 }}>
          <thead>
            <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
              {['Nom & Prénom','Email','Spécialité','Téléphone','Statut'].map(h => (
                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 600, color: '#64748b', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Chargement...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>Aucun enseignant trouvé</td></tr>
            ) : filtered.map(ens => (
              <tr key={ens.id} style={{ borderBottom: '1px solid #f1f5f9' }}
                onMouseOver={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseOut={e => e.currentTarget.style.background = 'transparent'}
              >
                <td style={{ padding: '14px 16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%', background: '#dbeafe',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 13, fontWeight: 700, color: '#1d4ed8', flexShrink: 0
                    }}>{ens.prenom?.[0]}{ens.nom?.[0]}</div>
                    <div>
                      <div style={{ fontWeight: 600 }}>{ens.prenom} {ens.nom}</div>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '14px 16px', color: '#475569' }}>{ens.email}</td>
                <td style={{ padding: '14px 16px', color: '#475569' }}>{ens.specialite || '—'}</td>
                <td style={{ padding: '14px 16px', color: '#475569' }}>{ens.telephone || '—'}</td>
                <td style={{ padding: '14px 16px' }}>
                  <span style={{
                    fontSize: 12, fontWeight: 600, padding: '3px 10px',
                    borderRadius: 20, background: ens.actif ? '#dcfce7' : '#fef2f2',
                    color: ens.actif ? '#16a34a' : '#dc2626'
                  }}>
                    {ens.actif ? 'Actif' : 'Inactif'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Modal */}
      {modal === 'add' && (
        <Modal title="Ajouter un enseignant" onClose={() => setModal(null)}>
          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', marginBottom: 14, color: '#dc2626', fontSize: 13 }}>{error}</div>}
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              <Field label="Prénom *" required value={form.prenom} onChange={e => setForm(f => ({ ...f, prenom: e.target.value }))} placeholder="Mohamed" />
              <Field label="Nom *" required value={form.nom} onChange={e => setForm(f => ({ ...f, nom: e.target.value }))} placeholder="Benali" />
            </div>
            <Field label="Email *" type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="m.benali@ecole.ma" />
            <Field label="Mot de passe *" type="password" required value={form.mot_de_passe} onChange={e => setForm(f => ({ ...f, mot_de_passe: e.target.value }))} placeholder="Minimum 8 caractères" />
            <Field label="Spécialité" value={form.specialite} onChange={e => setForm(f => ({ ...f, specialite: e.target.value }))} placeholder="ex: Mathématiques" />
            <Field label="Téléphone" value={form.telephone} onChange={e => setForm(f => ({ ...f, telephone: e.target.value }))} placeholder="ex: 0661234567" />
            <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
              <button type="button" onClick={() => setModal(null)} style={{
                flex: 1, padding: '10px', borderRadius: 8, border: '1.5px solid #e5e7eb',
                background: '#fff', color: '#374151', fontSize: 14, fontWeight: 500, cursor: 'pointer'
              }}>Annuler</button>
              <button type="submit" style={{
                flex: 1, padding: '10px', borderRadius: 8, border: 'none',
                background: 'linear-gradient(135deg, #3b82f6, #1d4ed8)', color: '#fff',
                fontSize: 14, fontWeight: 600, cursor: 'pointer'
              }}>Créer</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
