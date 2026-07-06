import React, { useEffect, useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function Matieres() {
  const { API } = useAuth();
  const [matieres, setMatieres] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ code: '', intitule: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [search, setSearch] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    API.get('/matieres').then(r => setMatieres(r.data)).finally(() => setLoading(false));
  }, [API]);

  useEffect(() => { load(); }, [load]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await API.post('/matieres', form);
      setSuccess('Matière ajoutée avec succès !');
      setForm({ code: '', intitule: '' });
      setShowForm(false);
      load();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de la création');
    }
  };

  const filtered = matieres.filter(m =>
    `${m.code} ${m.intitule}`.toLowerCase().includes(search.toLowerCase())
  );

  const colors = ['#dbeafe:#1d4ed8', '#dcfce7:#15803d', '#fef3c7:#b45309', '#ede9fe:#7c3aed', '#fee2e2:#dc2626', '#ffedd5:#c2410c'];
  const getColor = (i) => colors[i % colors.length].split(':');

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: '#0f172a', margin: 0 }}>Matières</h1>
          <p style={{ fontSize: 13, color: '#64748b', margin: '3px 0 0' }}>{matieres.length} matière(s) enregistrée(s)</p>
        </div>
        <button onClick={() => setShowForm(f => !f)} style={{
          padding: '9px 18px', borderRadius: 8, border: 'none',
          background: 'linear-gradient(135deg, #ea580c, #c2410c)', color: '#fff',
          fontSize: 13.5, fontWeight: 600, cursor: 'pointer'
        }}>
          {showForm ? '✕ Fermer' : '➕ Ajouter une matière'}
        </button>
      </div>

      {/* Add form inline */}
      {showForm && (
        <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9', marginBottom: 20 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, margin: '0 0 16px' }}>Nouvelle matière</h2>
          {error && <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '8px 12px', marginBottom: 14, color: '#dc2626', fontSize: 13 }}>{error}</div>}
          <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div style={{ flex: '0 0 160px' }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Code *</label>
              <input required value={form.code} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                placeholder="ex: INFO101" style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit', textTransform: 'uppercase' }}
              />
            </div>
            <div style={{ flex: 1 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>Intitulé *</label>
              <input required value={form.intitule} onChange={e => setForm(f => ({ ...f, intitule: e.target.value }))}
                placeholder="ex: Algorithmique et Programmation" style={{ width: '100%', padding: '9px 12px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit' }}
              />
            </div>
            <button type="submit" style={{ padding: '9px 20px', borderRadius: 8, border: 'none', background: 'linear-gradient(135deg, #ea580c, #c2410c)', color: '#fff', fontSize: 13.5, fontWeight: 600, cursor: 'pointer', flexShrink: 0 }}>
              Ajouter
            </button>
          </form>
        </div>
      )}

      {success && (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 8, padding: '10px 16px', marginBottom: 16, color: '#16a34a', fontSize: 13 }}>
          ✓ {success}
        </div>
      )}

      <div style={{ marginBottom: 16, position: 'relative' }}>
        <input
          placeholder="Rechercher une matière..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ width: '100%', padding: '9px 12px 9px 36px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 13.5, outline: 'none', background: '#fff', boxSizing: 'border-box' }}
        />
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }}>🔍</span>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#94a3b8' }}>Chargement...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#94a3b8' }}>
          <div style={{ fontSize: 48, marginBottom: 12 }}>📚</div>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Aucune matière</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 12 }}>
          {filtered.map((m, i) => {
            const [bg, text] = getColor(i);
            return (
              <div key={m.id} style={{
                background: '#fff', borderRadius: 10, padding: 16,
                boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: '1px solid #f1f5f9',
                display: 'flex', alignItems: 'center', gap: 14
              }}>
                <div style={{ width: 48, height: 48, borderRadius: 10, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 800, color: text, flexShrink: 0, letterSpacing: '0.05em' }}>
                  {m.code}
                </div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 14, color: '#0f172a' }}>{m.intitule}</div>
                  <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 2 }}>Code : {m.code}</div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
