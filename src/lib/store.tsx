import React, { createContext, useContext, useState, useEffect } from 'react';
import { Evento, Sistema, Notificacao, Observacao, MOCK_EVENTOS, MOCK_SISTEMAS, MOCK_NOTIFICACOES, MOCK_OBSERVACOES } from './mockData';

interface StoreContextType {
  eventos: Evento[];
  sistemas: Sistema[];
  notificacoes: Notificacao[];
  observacoes: Observacao[];
  
  // Eventos
  addEvento: (evento: Omit<Evento, 'id'>) => void;
  updateEvento: (id: string, evento: Partial<Evento>) => void;
  deleteEvento: (id: string) => void;
  
  // Sistemas
  toggleFavoritoSistema: (id: string) => void;
  updateUltimoAcesso: (id: string) => void;
  
  // Notificacoes
  marcarNotificacaoLida: (id: string) => void;
  marcarTodasLidas: () => void;
  limparNotificacoes: () => void;

  // Observacoes
  addObservacao: (texto: string) => void;
  deleteObservacao: (id: string) => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error('useStore must be used within StoreProvider');
  return context;
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [sistemas, setSistemas] = useState<Sistema[]>([]);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([]);
  const [observacoes, setObservacoes] = useState<Observacao[]>([]);
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    // Initialize from localStorage or mock data
    const savedEventos = localStorage.getItem('sap_hub_eventos');
    const savedSistemas = localStorage.getItem('sap_hub_sistemas');
    const savedNotificacoes = localStorage.getItem('sap_hub_notificacoes');
    const savedObservacoes = localStorage.getItem('sap_hub_observacoes');

    if (savedEventos) setEventos(JSON.parse(savedEventos));
    else setEventos(MOCK_EVENTOS);

    if (savedSistemas) setSistemas(JSON.parse(savedSistemas));
    else setSistemas(MOCK_SISTEMAS);

    if (savedNotificacoes) setNotificacoes(JSON.parse(savedNotificacoes));
    else setNotificacoes(MOCK_NOTIFICACOES);

    if (savedObservacoes) setObservacoes(JSON.parse(savedObservacoes));
    else setObservacoes(MOCK_OBSERVACOES);

    setIsInitialized(true);
  }, []);

  useEffect(() => {
    if (!isInitialized) return;
    localStorage.setItem('sap_hub_eventos', JSON.stringify(eventos));
    localStorage.setItem('sap_hub_sistemas', JSON.stringify(sistemas));
    localStorage.setItem('sap_hub_notificacoes', JSON.stringify(notificacoes));
    localStorage.setItem('sap_hub_observacoes', JSON.stringify(observacoes));
  }, [eventos, sistemas, notificacoes, observacoes, isInitialized]);

  const addEvento = (evento: Omit<Evento, 'id'>) => {
    const newEvento = { ...evento, id: `e_${Date.now()}` };
    setEventos(prev => [...prev, newEvento]);
  };

  const updateEvento = (id: string, updates: Partial<Evento>) => {
    setEventos(prev => prev.map(e => e.id === id ? { ...e, ...updates } : e));
  };

  const deleteEvento = (id: string) => {
    setEventos(prev => prev.filter(e => e.id !== id));
  };

  const toggleFavoritoSistema = (id: string) => {
    setSistemas(prev => prev.map(s => s.id === id ? { ...s, favorito: !s.favorito } : s));
  };

  const updateUltimoAcesso = (id: string) => {
    setSistemas(prev => prev.map(s => s.id === id ? { ...s, ultimoAcesso: new Date().toISOString() } : s));
  };

  const marcarNotificacaoLida = (id: string) => {
    setNotificacoes(prev => prev.map(n => n.id === id ? { ...n, lida: true } : n));
  };

  const marcarTodasLidas = () => {
    setNotificacoes(prev => prev.map(n => ({ ...n, lida: true })));
  };

  const limparNotificacoes = () => {
    setNotificacoes([]);
  };

  const addObservacao = (texto: string) => {
    const nova: Observacao = {
      id: `o_${Date.now()}`,
      texto,
      autor: 'Você',
      criadaEm: new Date().toISOString(),
    };
    setObservacoes(prev => [nova, ...prev]);
  };

  const deleteObservacao = (id: string) => {
    setObservacoes(prev => prev.filter(o => o.id !== id));
  };

  if (!isInitialized) return null;

  return (
    <StoreContext.Provider value={{
      eventos, sistemas, notificacoes, observacoes,
      addEvento, updateEvento, deleteEvento,
      toggleFavoritoSistema, updateUltimoAcesso,
      marcarNotificacaoLida, marcarTodasLidas, limparNotificacoes,
      addObservacao, deleteObservacao
    }}>
      {children}
    </StoreContext.Provider>
  );
};
