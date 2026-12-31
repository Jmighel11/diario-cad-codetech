import React, { useState, useEffect, useRef } from 'react';
import {
  Plus,
  FolderKanban,
  Calendar,
  Clock,
  Sparkles,
  FileDown,
  Trash2,
  Edit3,
  Check,
  X,
  Image as ImageIcon,
  Layers,
  ChevronRight,
  Cpu,
  AlertCircle,
  Loader2,
  Upload,
  FileText,
  Printer,
  CheckCircle2,
  RotateCcw,
  Box,
  Wrench
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  onAuthStateChanged
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';

// --- Configuração do Firebase ---
const firebaseConfig = {
  apiKey: "AIzaSyDUAN6teLLCOMS5kZw8ru1FWgREza5pKKc",
  authDomain: "diario-cad-codetech.firebaseapp.com",
  projectId: "diario-cad-codetech",
  storageBucket: "diario-cad-codetech.firebasestorage.app",
  messagingSenderId: "16208953007",
  appId: "1:16208953007:web:db604d77f8a1ad67265e5a"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'codetech-ftc-cad';
const TEAM_SPACE_ID = 'AO85i5WvCjSBskuW4b0Dul2DAr92';

// --- Utilitário para gerar SVGs técnicos minimalistas em modo claro ---
const makeCadPreviewSvg = (title, subtitle, accent = '#2563eb') => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="450" viewBox="0 0 800 450">
    <rect width="800" height="450" fill="#f8fafc"/>
    <defs>
      <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
        <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#e2e8f0" stroke-width="1"/>
      </pattern>
    </defs>
    <rect width="800" height="450" fill="url(#grid)"/>
    <g stroke="${accent}" stroke-width="1.75" fill="none" opacity="0.9">
      <rect x="190" y="125" width="420" height="200" rx="12" stroke-dasharray="6 4" fill="#ffffff" fill-opacity="0.85"/>
      <rect x="220" y="155" width="360" height="140" rx="8" fill="#eff6ff" fill-opacity="0.5"/>
      <circle cx="245" cy="148" r="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="555" cy="148" r="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="245" cy="302" r="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <circle cx="555" cy="302" r="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="2"/>
      <line x1="245" y1="148" x2="555" y2="302" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
      <line x1="555" y1="148" x2="245" y2="302" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3 3"/>
      <rect x="345" y="198" width="110" height="54" rx="6" fill="#ffffff" stroke="#4f46e5" stroke-width="2"/>
    </g>
    <text x="40" y="50" fill="#0f172a" font-family="ui-monospace, SFMono-Regular, monospace" font-size="14" font-weight="700" letter-spacing="1.5">CODETECH FTC · CAD VIEWPORT</text>
    <text x="40" y="76" fill="${accent}" font-family="ui-monospace, SFMono-Regular, monospace" font-size="13" font-weight="600">${title}</text>
    <text x="40" y="422" fill="#64748b" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13">${subtitle}</text>
    <text x="665" y="422" fill="#475569" font-family="ui-monospace, SFMono-Regular, monospace" font-size="12">ESC 1:2 · MM</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};

// --- Dados iniciais de exemplo ---
const SEED_PROJECT = {
  id: 'proj-chassi-mecanum-v2',
  name: 'Chassi Mecanum v2 - Temporada',
  subsystem: 'Drivetrain / Base Móvel',
  status: 'Em andamento',
  startDate: '2026-10-05',
  targetDate: '2026-11-20',
  description:
    'Redesenho completo do chassi mecanum visando redução de peso, maior rigidez torcional e integração modular para o elevador linear e o sistema de intake.'
};

const SEED_ENTRIES = [
  {
    id: 'entry-seed-1',
    projectId: 'proj-chassi-mecanum-v2',
    date: '2026-10-06',
    title: 'Estrutura base e posicionamento dos motores 5203',
    version: 'v1.0',
    hours: 3.5,
    description:
      'Iniciamos o esboço paramétrico do chassi respeitando o limite de 18"x18" da temporada FTC. Posicionamos as 4 rodas mecanum de 96mm com entre-eixos de 336mm e alocamos os motores planetários dentro das placas laterais em alumínio 6061-T6 de 3mm para proteger as caixas de redução contra impactos.',
    photos: [
      {
        id: 'ph-1',
        dataUrl: makeCadPreviewSvg(
          'LAYOUT INICIAL DO CHASSI — VISTA SUPERIOR',
          'Placas laterais em alumínio 3mm + 4x Rodas Mecanum 96mm',
          '#2563eb'
        ),
        caption: 'Esboço paramétrico da base e alinhamento das rodas mecanum.'
      }
    ],
    createdAt: 1760000000000
  },
  {
    id: 'entry-seed-2',
    projectId: 'proj-chassi-mecanum-v2',
    date: '2026-10-08',
    title: 'Reforços estruturais, pocketing e montagem do hub',
    version: 'v1.2',
    hours: 4.0,
    description:
      'Aplicamos recortes de alívio de peso (pocketing) triangulados nas chapas laterais, reduzindo a massa estimada em 18% sem comprometer a resistência estrutural. Definimos os suportes em impressão 3D (PETG) para o Control Hub, Expansion Hub e a bateria de 12V no centro de gravidade mais baixo possível.',
    photos: [
      {
        id: 'ph-2',
        dataUrl: makeCadPreviewSvg(
          'REVISÃO V1.2 — ALÍVIO DE PESO E ELETRÔNICA',
          'Redução de massa: -18% | Centro de gravidade rebaixado',
          '#4f46e5'
        ),
        caption: 'Comparativo de rigidez após pocketing e posicionamento da bateria.'
      }
    ],
    createdAt: 1760100000000
  }
];

// --- Compactação de imagens em Base64 (canvas) ---
const compressImageFile = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 900;
        const MAX_HEIGHT = 900;
        let width = img.width;
        let height = img.height;

        if (width > height && width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        } else if (height > MAX_HEIGHT) {
          width = Math.round((width * MAX_HEIGHT) / height);
          height = MAX_HEIGHT;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
        resolve(dataUrl);
      };
      img.onerror = (err) => reject(err);
      img.src = e.target.result;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

// --- Chamada à Groq API (gratuita e ultrarrápida) ---
const getGroqApiKey = () => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_API_KEY) {
      return import.meta.env.VITE_GROQ_API_KEY;
    }
    if (typeof window !== 'undefined' && window.__VITE_GROQ_API_KEY) {
      return window.__VITE_GROQ_API_KEY;
    }
    if (typeof process !== 'undefined' && process.env?.VITE_GROQ_API_KEY) {
      return process.env.VITE_GROQ_API_KEY;
    }
  } catch (err) {
    console.warn('Erro ao ler VITE_GROQ_API_KEY:', err);
  }
  return '';
};

const enhanceTextWithGemini = async (draftText, mode, contextInfo) => {
  const apiKey = getGroqApiKey();
  if (!apiKey) {
    throw new Error(
      'Chave da Groq não configurada. Adicione VITE_GROQ_API_KEY na Vercel e faça Redeploy.'
    );
  }
  const apiUrl = 'https://api.groq.com/openai/v1/chat/completions';

  let modeInstruction = '';
  if (mode === 'technical') {
    modeInstruction =
      'Reescreva o texto com linguagem técnica de engenharia mecânica e CAD, precisa e profissional, mantendo todos os dados reais citados.';
  } else if (mode === 'bullets') {
    modeInstruction =
      'Resuma e organize o texto em tópicos curtos e objetivos (bullet points) com verbos no passado, ideal para leitura rápida de jurados.';
  } else {
    modeInstruction =
      'Formate o texto especificamente para o Engineering Portfolio / Notebook da FIRST Tech Challenge (FTC), destacando a decisão de projeto, justificativa técnica e impacto no desempenho do robô.';
  }

  const systemPrompt = `Você é um engenheiro mentor especialista em robótica competitiva FIRST Tech Challenge (FTC) e CAD (Onshape / Fusion 360 / SolidWorks).
Sua tarefa é melhorar rascunhos diários de cadistas da equipe CodeTech FTC em português do Brasil.
Regras:
- Responda APENAS com o texto melhorado, sem saudações, sem explicações extras e sem blocos markdown de código.
- Preserve medidas, versões, nomes de peças e fatos citados pelo usuário. Não invente dados numéricos que não estejam no texto.
- Estilo solicitado: ${modeInstruction}`;

  const userQuery = `Contexto do projeto: ${contextInfo.projectName || 'Projeto CAD'} | Etapa: ${contextInfo.title || 'Registro diário'} | Versão: ${contextInfo.version || 'N/A'}

Rascunho do cadista:
"""
${draftText}
"""`;

  const candidateModels = [
    'llama-3.1-8b-instant',
    'llama-3.3-70b-versatile',
    'openai/gpt-oss-20b',
    'gemma2-9b-it'
  ];

  let lastError = null;
  for (const model of candidateModels) {
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userQuery }
          ],
          temperature: 0.4
        })
      });
      if (!response.ok) {
        const errBody = await response.json().catch(() => null);
        const errMsg =
          errBody?.error?.message || `Erro HTTP ${response.status}`;
        if (response.status === 404) {
          lastError = new Error(`Modelo ${model}: ${errMsg}`);
          continue;
        }
        throw new Error(errMsg);
      }
      const result = await response.json();
      const text = result.choices?.[0]?.message?.content;
      if (text) return text.trim();
      throw new Error('Resposta vazia da IA.');
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('Não foi possível conectar à Groq.');
};

// Badges em tons pastéis suaves (Light Mode)
const STATUS_STYLES = {
  'Em andamento': 'bg-[#EFF6FF] text-[#1D4ED8] border-[#1D4ED8]',
  'Em bancada': 'bg-[#EFF6FF] text-[#1D4ED8] border-[#1D4ED8]',
  'Em revisão': 'bg-[#FEF9C3] text-[#B45309] border-[#B45309]',
  Concluído: 'bg-[#ECFDF5] text-[#059669] border-[#059669]'
};

const STATUS_STAMP_LABEL = {
  'Em andamento': 'EM BANCADA',
  'Em bancada': 'EM BANCADA',
  'Em revisão': 'REVISÃO',
  Concluído: 'FINALIZADO'
};

const STATUS_DOT = {
  'Em andamento': 'bg-[#1D4ED8]',
  'Em bancada': 'bg-[#1D4ED8]',
  'Em revisão': 'bg-[#F59E0B]',
  Concluído: 'bg-[#059669]'
};

const getPolaroidTilt = (id, idx = 0) => {
  const str = String(id || idx);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) % 100;
  }
  const tilts = [-1.4, 1.1, -0.8, 1.5, -1.1, 0.9];
  return tilts[hash % tilts.length];
};

const formatDateBR = (isoDate) => {
  if (!isoDate) return '-';
  const [y, m, d] = isoDate.split('-');
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
};

// --- Formatador de texto (transforma **negritos** e - tópicos da IA no PDF) ---
const FormattedDescription = ({ text }) => {
  if (!text) return null;
  return (
    <div className="space-y-1.5 text-[13.5px] text-[#1E1E1E]/90 leading-relaxed">
      {text.split('\n').map((rawLine, i) => {
        const line = rawLine.trim();
        if (!line) return <div key={i} className="h-1" />;

        // Detecta subtítulos como "**Decisão de Projeto**" ou "• **Decisão de Projeto**"
        const cleanHeaderCheck = line.replace(/^[-•*]\s+/, '').replace(/:$/, '');
        if (
          cleanHeaderCheck.startsWith('**') &&
          cleanHeaderCheck.endsWith('**') &&
          cleanHeaderCheck.length > 4 &&
          !cleanHeaderCheck.slice(2, -2).includes('**')
        ) {
          return (
            <h4
              key={i}
              className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#1D4ED8] pt-2.5 pb-0.5 break-after-avoid"
            >
              {cleanHeaderCheck.slice(2, -2)}
            </h4>
          );
        }

        const isBullet = line.startsWith('- ') || line.startsWith('• ');
        const content = isBullet ? line.slice(2) : line;
        const parts = content.split(/(\*\*.*?\*\*)/g);

        const rendered = parts.map((part, pIdx) =>
          part.startsWith('**') && part.endsWith('**') ? (
            <strong key={pIdx} className="font-bold text-[#1E1E1E]">
              {part.slice(2, -2)}
            </strong>
          ) : (
            <span key={pIdx}>{part}</span>
          )
        );

        if (isBullet) {
          return (
            <div key={i} className="flex items-start gap-2 pl-1">
              <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#E11D48] shrink-0" />
              <p>{rendered}</p>
            </div>
          );
        }

        return <p key={i}>{rendered}</p>;
      })}
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState(null);
  const [isSyncing, setIsSyncing] = useState(true);

  const [projects, setProjects] = useState([SEED_PROJECT]);
  const [entries, setEntries] = useState(SEED_ENTRIES);
  const [selectedProjectId, setSelectedProjectId] = useState(SEED_PROJECT.id);

  const [toast, setToast] = useState(null);

  const [showProjectModal, setShowProjectModal] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [showEntryModal, setShowEntryModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [showReportPreview, setShowReportPreview] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const [projForm, setProjForm] = useState({
    name: '',
    subsystem: '',
    status: 'Em andamento',
    startDate: new Date().toISOString().split('T')[0],
    targetDate: '',
    description: ''
  });

  const [entryForm, setEntryForm] = useState({
    projectId: SEED_PROJECT.id,
    date: new Date().toISOString().split('T')[0],
    title: '',
    version: 'v1.0',
    hours: '2.0',
    description: '',
    photos: []
  });

  const [aiLoading, setAiLoading] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState('');
  const [aiMode, setAiMode] = useState('portfolio');
  const [aiError, setAiError] = useState('');
  const fileInputRef = useRef(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3200);
  };

  // 1) Autenticação Firebase
  useEffect(() => {
    if (!auth) {
      setIsSyncing(false);
      return;
    }
    const initAuth = async () => {
      try {
        await signInAnonymously(auth);
      } catch (e) {
        if (e?.code === 'auth/configuration-not-found') {
          console.warn(
            'Firebase Authentication ainda não foi ativado no console. Rodando em modo local.'
          );
          showToast(
            'Ative o Login Anônimo no Firebase Console para salvar na nuvem.',
            'info'
          );
        } else {
          console.error('Erro na autenticação:', e);
        }
        setIsSyncing(false);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsubscribe();
  }, []);

  // 2) Sincronização em tempo real com Firestore
  useEffect(() => {
    if (!user || !db) return;

    const projRef = collection(
      db,
      'artifacts',
      appId,
      'users',
      TEAM_SPACE_ID,
      'projects'
    );
    const entriesRef = collection(
      db,
      'artifacts',
      appId,
      'users',
      TEAM_SPACE_ID,
      'entries'
    );

    const unsubProj = onSnapshot(
      projRef,
      (snap) => {
        if (snap.empty) {
          setDoc(doc(projRef, SEED_PROJECT.id), SEED_PROJECT).catch(
            console.error
          );
          setProjects([SEED_PROJECT]);
          setSelectedProjectId(SEED_PROJECT.id);
        } else {
          const list = snap.docs.map((d) => d.data());
          list.sort((a, b) => (a.startDate || '').localeCompare(b.startDate || ''));
          setProjects(list);
          setSelectedProjectId((prev) =>
            list.some((p) => p.id === prev) ? prev : list[0].id
          );
        }
        setIsSyncing(false);
      },
      (err) => {
        console.error('Erro ao ler projetos:', err);
        setIsSyncing(false);
      }
    );

    const unsubEntries = onSnapshot(
      entriesRef,
      (snap) => {
        if (snap.empty) {
          SEED_ENTRIES.forEach((en) => {
            setDoc(doc(entriesRef, en.id), en).catch(console.error);
          });
          setEntries(SEED_ENTRIES);
        } else {
          const list = snap.docs.map((d) => d.data());
          list.sort((a, b) => {
            const cmp = (b.date || '').localeCompare(a.date || '');
            return cmp !== 0 ? cmp : (b.createdAt || 0) - (a.createdAt || 0);
          });
          setEntries(list);
        }
      },
      (err) => {
        console.error('Erro ao ler registros:', err);
      }
    );

    return () => {
      unsubProj();
      unsubEntries();
    };
  }, [user]);

  const activeProject =
    projects.find((p) => p.id === selectedProjectId) || projects[0] || null;

  const projectEntries = entries.filter(
    (e) => e.projectId === (activeProject?.id || '')
  );

  const totalHoursProject = projectEntries.reduce(
    (acc, curr) => acc + (parseFloat(curr.hours) || 0),
    0
  );

  const totalPhotosProject = projectEntries.reduce(
    (acc, curr) => acc + (curr.photos?.length || 0),
    0
  );

  // --- CRUD Projetos ---
  const openNewProject = () => {
    setEditingProject(null);
    setProjForm({
      name: '',
      subsystem: '',
      status: 'Em andamento',
      startDate: new Date().toISOString().split('T')[0],
      targetDate: '',
      description: ''
    });
    setShowProjectModal(true);
  };

  const openEditProject = (proj) => {
    setEditingProject(proj);
    setProjForm({ ...proj });
    setShowProjectModal(true);
  };

  const saveProject = async (e) => {
    e.preventDefault();
    if (!projForm.name.trim()) return;

    const id = editingProject ? editingProject.id : `proj-${Date.now()}`;
    const payload = { ...projForm, id };

    if (user && db) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'users', TEAM_SPACE_ID, 'projects', id),
          payload
        );
      } catch (err) {
        console.error(err);
        showToast('Erro ao salvar projeto na nuvem.', 'error');
        return;
      }
    } else {
      setProjects((prev) =>
        editingProject
          ? prev.map((p) => (p.id === id ? payload : p))
          : [...prev, payload]
      );
    }

    setSelectedProjectId(id);
    setShowProjectModal(false);
    showToast(
      editingProject ? 'Projeto atualizado!' : 'Projeto criado com sucesso!',
      'success'
    );
  };

  // --- CRUD Registros ---
  const openNewEntry = () => {
    setEditingEntry(null);
    setAiSuggestion('');
    setAiError('');
    setEntryForm({
      projectId: activeProject?.id || projects[0]?.id || '',
      date: new Date().toISOString().split('T')[0],
      title: '',
      version: 'v1.0',
      hours: '2.0',
      description: '',
      photos: []
    });
    setShowEntryModal(true);
  };

  const openEditEntry = (entry) => {
    setEditingEntry(entry);
    setAiSuggestion('');
    setAiError('');
    setEntryForm({
      ...entry,
      hours: String(entry.hours ?? 0),
      photos: entry.photos ? [...entry.photos] : []
    });
    setShowEntryModal(true);
  };

  const handlePhotoUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    try {
      const processed = await Promise.all(
        files.map(async (f) => ({
          id: `ph-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          dataUrl: await compressImageFile(f),
          caption: f.name.replace(/\.[^/.]+$/, '')
        }))
      );
      setEntryForm((prev) => ({
        ...prev,
        photos: [...prev.photos, ...processed]
      }));
    } catch (err) {
      console.error(err);
      showToast('Erro ao processar imagem.', 'error');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const updatePhotoCaption = (photoId, caption) => {
    setEntryForm((prev) => ({
      ...prev,
      photos: prev.photos.map((p) => (p.id === photoId ? { ...p, caption } : p))
    }));
  };

  const removePhoto = (photoId) => {
    setEntryForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((p) => p.id !== photoId)
    }));
  };

  const saveEntry = async (e) => {
    e.preventDefault();
    if (!entryForm.title.trim() || !entryForm.projectId) return;

    const id = editingEntry ? editingEntry.id : `entry-${Date.now()}`;
    const payload = {
      ...entryForm,
      id,
      hours: parseFloat(entryForm.hours) || 0,
      createdAt: editingEntry ? editingEntry.createdAt : Date.now()
    };

    if (user && db) {
      try {
        await setDoc(
          doc(db, 'artifacts', appId, 'users', TEAM_SPACE_ID, 'entries', id),
          payload
        );
      } catch (err) {
        console.error(err);
        showToast('Erro ao salvar registro (verifique o tamanho das fotos).', 'error');
        return;
      }
    } else {
      setEntries((prev) => {
        const next = editingEntry
          ? prev.map((item) => (item.id === id ? payload : item))
          : [payload, ...prev];
        return next.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
      });
    }

    setShowEntryModal(false);
    showToast(
      editingEntry ? 'Registro atualizado!' : 'Registro adicionado ao diário!',
      'success'
    );
  };

  const executeDelete = async () => {
    if (!confirmDelete) return;
    const { type, id } = confirmDelete;
    if (type === 'project') {
      const relatedEntries = entries.filter((e) => e.projectId === id);
      if (user && db) {
        await deleteDoc(
          doc(db, 'artifacts', appId, 'users', TEAM_SPACE_ID, 'projects', id)
        );
        for (const en of relatedEntries) {
          await deleteDoc(
            doc(db, 'artifacts', appId, 'users', TEAM_SPACE_ID, 'entries', en.id)
          );
        }
      } else {
        const remaining = projects.filter((p) => p.id !== id);
        setProjects(remaining);
        setEntries(entries.filter((e) => e.projectId !== id));
        if (selectedProjectId === id) {
          setSelectedProjectId(remaining[0]?.id || '');
        }
      }
      showToast('Projeto removido.', 'info');
    } else {
      if (user && db) {
        await deleteDoc(
          doc(db, 'artifacts', appId, 'users', TEAM_SPACE_ID, 'entries', id)
        );
      } else {
        setEntries((prev) => prev.filter((e) => e.id !== id));
      }
      showToast('Registro excluído.', 'info');
    }
    setConfirmDelete(null);
  };

  // --- Acionamento da IA ---
  const handleRunAI = async (mode) => {
    if (!entryForm.description.trim()) {
      setAiError('Escreva primeiro um rascunho na descrição para a IA melhorar.');
      return;
    }
    setAiError('');
    setAiMode(mode);
    setAiLoading(true);
    setAiSuggestion('');
    try {
      const proj = projects.find((p) => p.id === entryForm.projectId);
      const improved = await enhanceTextWithGemini(entryForm.description, mode, {
        projectName: proj?.name,
        title: entryForm.title,
        version: entryForm.version
      });
      setAiSuggestion(improved);
    } catch (err) {
      console.error(err);
      setAiError(
        err?.message ||
          'Não foi possível gerar a sugestão agora. Tente novamente.'
      );
    } finally {
      setAiLoading(false);
    }
  };

  const acceptAiSuggestion = () => {
    if (!aiSuggestion) return;
    setEntryForm((prev) => ({ ...prev, description: aiSuggestion }));
    setAiSuggestion('');
    showToast('Texto aprimorado aplicado!', 'success');
  };

  const chronologicalEntries = [...projectEntries].sort((a, b) =>
    (a.date || '').localeCompare(b.date || '')
  );

  return (
    <div className="min-h-screen paper-grid-bg text-[#1E1E1E] font-sketch antialiased selection:bg-[#FDE047] selection:text-[#1E1E1E]">
      {/* Fontes Google + Estilo Caderno de Bancada / Maker Zine + Regras de Impressão */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600;700&family=IBM+Plex+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap');

        .font-sketch {
          font-family: 'Space Grotesk', system-ui, -apple-system, sans-serif;
        }
        .font-hand {
          font-family: 'Caveat', cursive;
        }
        .font-mono-tech {
          font-family: 'IBM Plex Mono', ui-monospace, SFMono-Regular, monospace;
        }

        .paper-grid-bg {
          background-color: #F6F3EB;
          background-image:
            linear-gradient(to right, rgba(30, 30, 30, 0.06) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(30, 30, 30, 0.06) 1px, transparent 1px),
            linear-gradient(to right, rgba(30, 30, 30, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(30, 30, 30, 0.03) 1px, transparent 1px);
          background-size: 40px 40px, 40px 40px, 8px 8px, 8px 8px;
        }

        .zine-card {
          border: 2px solid #1E1E1E;
          box-shadow: 4px 4px 0px #1E1E1E;
        }
        .zine-card-sm {
          border: 2px solid #1E1E1E;
          box-shadow: 3px 3px 0px #1E1E1E;
        }
        .zine-btn {
          border: 2px solid #1E1E1E;
          box-shadow: 3px 3px 0px #1E1E1E;
          transition: transform 0.1s ease, box-shadow 0.1s ease;
        }
        .zine-btn:hover:not(:disabled) {
          transform: translate(-1px, -1px);
          box-shadow: 4px 4px 0px #1E1E1E;
        }
        .zine-btn:active:not(:disabled) {
          transform: translate(2px, 2px);
          box-shadow: 1px 1px 0px #1E1E1E;
        }

        .washi-tape {
          background: rgba(253, 224, 71, 0.72);
          border-left: 1px dashed rgba(30, 30, 30, 0.25);
          border-right: 1px dashed rgba(30, 30, 30, 0.25);
          box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
        }

        .stamp-badge {
          font-family: 'IBM Plex Mono', monospace;
          font-weight: 700;
          letter-spacing: 0.08em;
          border: 2px dashed currentColor;
          transform: rotate(-3deg);
          text-transform: uppercase;
        }

        .polaroid-frame {
          background: #FFFFFF;
          border: 2px solid #1E1E1E;
          box-shadow: 4px 4px 0px rgba(30, 30, 30, 0.9);
          padding: 10px 10px 14px 10px;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .polaroid-frame:hover {
          transform: rotate(0deg) scale(1.015) !important;
          box-shadow: 6px 6px 0px #1E1E1E;
          z-index: 10;
        }

        .postit-note {
          background: #FEF08A;
          border: 2px solid #1E1E1E;
          box-shadow: 4px 4px 0px #1E1E1E;
        }

        .marker-highlight {
          background: linear-gradient(120deg, rgba(253, 224, 71, 0.65) 0%, rgba(253, 224, 71, 0.85) 100%);
          padding: 0 4px;
          border-radius: 3px;
        }

        @media print {
          body {
            background: #FFFFFF !important;
            color: #1E1E1E !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .no-print {
            display: none !important;
          }
          .page-break-inside-avoid {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          .pdf-polaroid {
            transform: none !important;
            margin-top: 0 !important;
            padding-top: 14px !important;
          }
          .pdf-polaroid .washi-tape {
            top: 4px !important;
            transform: translateX(-50%) rotate(0deg) !important;
          }
          .pdf-sheet {
            padding: 10mm 12mm !important;
          }
          @page {
            margin: 0;
            size: A4 portrait;
          }
        }
      `}</style>

      {/* --- Toast estilo etiqueta adesiva --- */}
      {toast && (
        <div
          className={`no-print fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-2.5 rounded-lg zine-card-sm text-sm font-semibold transition-all ${
            toast.type === 'success'
              ? 'bg-[#ECFDF5] text-[#065F46]'
              : toast.type === 'error'
              ? 'bg-[#FFF1F2] text-[#9F1239]'
              : 'bg-[#FEF9C3] text-[#1E1E1E]'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="w-4 h-4 text-[#E11D48]" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#1D4ED8]" />
          )}
          {toast.message}
        </div>
      )}

      {/* --- LAYOUT PRINCIPAL (Caderno de Bancada / Maker Zine) --- */}
      <div className="no-print flex flex-col lg:flex-row min-h-screen">
        {/* Sidebar Lateral estilo Capa / Índice do Caderno */}
        <aside className="w-full lg:w-80 bg-[#EFEAE0] border-b-2 lg:border-b-0 lg:border-r-2 border-[#1E1E1E] flex flex-col shrink-0">
          {/* Emblema / Logo CodeTech FTC */}
          <div className="px-5 py-5 border-b-2 border-[#1E1E1E] bg-[#F6F3EB]">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-[#1E1E1E] text-[#FDE047] border-2 border-[#1E1E1E] shadow-[3px_3px_0px_#E11D48] flex items-center justify-center shrink-0">
                  <Cpu className="w-5 h-5" />
                </div>
                <div className="leading-none">
                  <h1 className="text-xl font-bold tracking-tight text-[#1E1E1E]">
                    CodeTech <span className="text-[#E11D48]">FTC</span>
                  </h1>
                  <p className="font-hand text-xl font-bold text-[#1D4ED8] -mt-0.5 leading-tight">
                    Diário de Bordo • CAD
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] font-mono-tech text-[#1E1E1E]/80 bg-[#FFFFFF] border-2 border-[#1E1E1E] rounded px-2.5 py-1.5">
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <span
                  className={`w-2 h-2 rounded-full border border-[#1E1E1E] ${
                    isSyncing ? 'bg-[#F59E0B] animate-pulse' : 'bg-[#059669]'
                  }`}
                />
                {isSyncing ? 'SALVANDO...' : 'BANCADA OK'}
              </span>
              <span className="text-[10px] font-bold text-[#1D4ED8]">
                LOG v2.6
              </span>
            </div>
          </div>

          {/* Lista de Projetos (Abas / Pastas de Caderno) */}
          <div className="p-4 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between mb-3 px-1">
              <span className="font-mono-tech text-[11px] font-bold uppercase tracking-wider text-[#1E1E1E]">
                // Projetos ({projects.length})
              </span>
              <button
                onClick={openNewProject}
                className="p-1 rounded bg-[#FDE047] hover:bg-[#FACC15] border-2 border-[#1E1E1E] text-[#1E1E1E] transition-transform active:translate-y-0.5"
                title="Novo Projeto"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <nav className="space-y-2.5">
              {projects.map((proj) => {
                const isActive = proj.id === activeProject?.id;
                const count = entries.filter((e) => e.projectId === proj.id).length;
                return (
                  <button
                    key={proj.id}
                    onClick={() => setSelectedProjectId(proj.id)}
                    className={`w-full text-left px-3.5 py-3 rounded-lg transition-all group border-2 border-[#1E1E1E] ${
                      isActive
                        ? 'bg-[#FFFFFF] shadow-[3px_3px_0px_#1E1E1E] -translate-x-0.5 -translate-y-0.5'
                        : 'bg-[#F6F3EB] hover:bg-[#FFFFFF] shadow-none'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm truncate font-bold ${
                          isActive ? 'text-[#1E1E1E]' : 'text-[#1E1E1E]/80'
                        }`}
                      >
                        {proj.name}
                      </span>
                      <ChevronRight
                        className={`w-4 h-4 shrink-0 transition-transform ${
                          isActive
                            ? 'text-[#E11D48] translate-x-0.5'
                            : 'text-[#1E1E1E]/40 group-hover:text-[#1E1E1E]'
                        }`}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] font-bold uppercase text-[#1E1E1E]/75 truncate">
                        <span
                          className={`w-2 h-2 rounded-full border border-[#1E1E1E] shrink-0 ${
                            STATUS_DOT[proj.status] || 'bg-[#1D4ED8]'
                          }`}
                        />
                        {STATUS_STAMP_LABEL[proj.status] || proj.status}
                      </span>
                      <span className="font-mono-tech text-[10px] font-bold bg-[#EFEAE0] border border-[#1E1E1E] px-1.5 py-0.5 rounded">
                        {count} pg
                      </span>
                    </div>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Botão de Novo Projeto no rodapé */}
          <div className="p-4 border-t-2 border-[#1E1E1E] bg-[#F6F3EB]">
            <button
              onClick={openNewProject}
              className="w-full py-2.5 px-3 rounded-lg bg-[#FFFFFF] hover:bg-[#FDE047] text-[#1E1E1E] text-xs font-bold flex items-center justify-center gap-1.5 zine-btn"
            >
              <Plus className="w-4 h-4" />
              NOVO PROJETO CAD
            </button>
            <p className="font-hand text-center text-base text-[#1E1E1E]/70 mt-2.5">
              “Medir duas vezes, imprimir uma.”
            </p>
          </div>
        </aside>

        {/* Área Central — Folha do Caderno */}
        <main className="flex-1 min-w-0">
          {activeProject ? (
            <div className="max-w-4xl mx-auto px-5 sm:px-10 py-8 sm:py-11">
              {/* Cabeçalho do Projeto (Estilo Prancha Técnica) */}
              <header className="mb-10 bg-[#FFFFFF] zine-card rounded-xl p-6 sm:p-8 relative">
                {/* Fita adesiva decorativa no topo da prancha */}
                <div className="washi-tape absolute -top-3 left-10 w-24 h-6 -rotate-2 pointer-events-none" />
                <div className="washi-tape absolute -top-3 right-12 w-20 h-6 rotate-3 pointer-events-none hidden sm:block" />

                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <span className="font-mono-tech text-xs font-bold text-[#1D4ED8] bg-[#EFF6FF] border-2 border-[#1D4ED8] px-2.5 py-0.5 rounded">
                    {activeProject.subsystem || 'SUBSISTEMA GERAL'}
                  </span>
                  {/* Carimbo de borracha inclinado */}
                  <span
                    className={`stamp-badge text-xs px-3 py-1 rounded ${
                      STATUS_STYLES[activeProject.status] ||
                      STATUS_STYLES['Em bancada']
                    }`}
                  >
                    {STATUS_STAMP_LABEL[activeProject.status] ||
                      activeProject.status}
                  </span>
                </div>

                <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
                  <div className="min-w-0 flex-1">
                    <h2 className="text-3xl sm:text-4xl font-bold text-[#1E1E1E] tracking-tight leading-tight">
                      <span className="marker-highlight">
                        {activeProject.name}
                      </span>
                    </h2>
                    {activeProject.description && (
                      <p className="text-[15px] text-[#1E1E1E]/85 mt-3.5 leading-relaxed max-w-2xl">
                        {activeProject.description}
                      </p>
                    )}
                  </div>

                  {/* Ações táteis */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => openEditProject(activeProject)}
                      className="p-2.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FEF9C3] text-[#1E1E1E] zine-btn"
                      title="Editar projeto"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        setConfirmDelete({
                          type: 'project',
                          id: activeProject.id,
                          label: activeProject.name
                        })
                      }
                      className="p-2.5 rounded-lg bg-[#FFFFFF] hover:bg-[#FFE4E6] text-[#E11D48] zine-btn"
                      title="Excluir projeto"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setShowReportPreview(true)}
                      className="px-3.5 py-2.5 rounded-lg bg-[#F6F3EB] hover:bg-[#FEF08A] text-[#1E1E1E] text-sm font-bold flex items-center gap-1.5 zine-btn"
                    >
                      <FileDown className="w-4 h-4" />
                      Gerar PDF
                    </button>
                    <button
                      onClick={openNewEntry}
                      className="px-4 py-2.5 rounded-lg bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-bold flex items-center gap-1.5 zine-btn"
                    >
                      <Plus className="w-4 h-4" />
                      Anotar Dia
                    </button>
                  </div>
                </div>

                {/* Carimbos de Métricas / Metadados da Prancha */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-7 pt-5 border-t-2 border-dashed border-[#1E1E1E]/25">
                  <div className="bg-[#F6F3EB] border-2 border-[#1E1E1E] rounded-lg px-3.5 py-2.5">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-[#1E1E1E]/60 flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5" />
                      Registros
                    </span>
                    <p className="font-mono-tech text-xl font-bold text-[#1E1E1E] mt-0.5 tabular-nums">
                      {projectEntries.length}
                    </p>
                  </div>
                  <div className="bg-[#F6F3EB] border-2 border-[#1E1E1E] rounded-lg px-3.5 py-2.5">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-[#1E1E1E]/60 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Horas CAD
                    </span>
                    <p className="font-mono-tech text-xl font-bold text-[#1D4ED8] mt-0.5 tabular-nums">
                      {totalHoursProject.toFixed(1)}h
                    </p>
                  </div>
                  <div className="bg-[#F6F3EB] border-2 border-[#1E1E1E] rounded-lg px-3.5 py-2.5">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-[#1E1E1E]/60 flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5" />
                      Fotos
                    </span>
                    <p className="font-mono-tech text-xl font-bold text-[#059669] mt-0.5 tabular-nums">
                      {totalPhotosProject}
                    </p>
                  </div>
                  <div className="bg-[#F6F3EB] border-2 border-[#1E1E1E] rounded-lg px-3.5 py-2.5">
                    <span className="font-mono-tech text-[10px] font-bold uppercase text-[#1E1E1E]/60 flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      Meta
                    </span>
                    <p className="font-mono-tech text-[14px] font-bold text-[#E11D48] mt-1.5">
                      {activeProject.targetDate
                        ? formatDateBR(activeProject.targetDate)
                        : 'Em aberto'}
                    </p>
                  </div>
                </div>
              </header>

              {/* Linha do Tempo (Costura de Caderno / Cota Técnica) */}
              <section>
                <div className="flex items-center justify-between pb-3 mb-7 border-b-2 border-[#1E1E1E]">
                  <h3 className="font-mono-tech text-xs font-bold uppercase tracking-wider text-[#1E1E1E] flex items-center gap-2">
                    <Wrench className="w-4 h-4 text-[#E11D48]" />
                    LINHA DO TEMPO // LOGBOOK DE BANCADA
                  </h3>
                  <span className="font-hand text-lg font-bold text-[#1D4ED8]">
                    do mais recente pro início ↓
                  </span>
                </div>

                {projectEntries.length === 0 ? (
                  <div className="bg-[#FFFFFF] border-2 border-dashed border-[#1E1E1E] rounded-xl p-12 text-center">
                    <div className="w-12 h-12 rounded-lg bg-[#FDE047] border-2 border-[#1E1E1E] flex items-center justify-center mx-auto mb-3 shadow-[3px_3px_0px_#1E1E1E]">
                      <Box className="w-6 h-6 text-[#1E1E1E]" />
                    </div>
                    <h4 className="text-lg font-bold text-[#1E1E1E]">
                      Página em branco!
                    </h4>
                    <p className="font-hand text-xl text-[#1E1E1E]/75 mt-1 mb-6 max-w-sm mx-auto">
                      Cola aqui suas primeiras capturas do CAD e conta o que você desenhou hoje.
                    </p>
                    <button
                      onClick={openNewEntry}
                      className="px-4 py-2.5 rounded-lg bg-[#1D4ED8] text-white text-sm font-bold inline-flex items-center gap-1.5 zine-btn"
                    >
                      <Plus className="w-4 h-4" />
                      Criar Primeiro Registro
                    </button>
                  </div>
                ) : (
                  <div className="relative pl-6 sm:pl-9 space-y-8">
                    {/* Linha vertical tracejada (costura / cota técnica) */}
                    <div
                      className="absolute left-[7px] sm:left-[11px] top-3 bottom-3 border-l-2 border-dashed border-[#1E1E1E]/40 pointer-events-none"
                      aria-hidden="true"
                    />

                    {projectEntries.map((entry, entryIdx) => (
                      <article
                        key={entry.id}
                        className="relative bg-[#FFFFFF] zine-card rounded-xl p-6 sm:p-7"
                      >
                        {/* Nó marcador na linha do tempo */}
                        <span
                          className="absolute -left-[24px] sm:-left-[32px] top-7 w-4 h-4 rounded-full bg-[#FDE047] border-2 border-[#1E1E1E] shadow-[2px_2px_0px_#1E1E1E]"
                          aria-hidden="true"
                        />

                        <div className="flex flex-wrap items-start justify-between gap-3 mb-4 pb-3 border-b-2 border-dashed border-[#1E1E1E]/20">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs font-mono-tech mb-2">
                              <span className="font-bold text-[#1E1E1E] bg-[#F6F3EB] border border-[#1E1E1E] px-2 py-0.5 rounded inline-flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-[#E11D48]" />
                                {formatDateBR(entry.date)}
                              </span>
                              <span className="font-bold text-[#1D4ED8] bg-[#EFF6FF] border border-[#1D4ED8] px-2 py-0.5 rounded">
                                {entry.version || 'v1.0'}
                              </span>
                              <span className="font-bold text-[#059669] bg-[#ECFDF5] border border-[#059669] px-2 py-0.5 rounded inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {Number(entry.hours || 0).toFixed(1)}h
                              </span>
                            </div>
                            <h4 className="text-xl font-bold text-[#1E1E1E] tracking-tight">
                              {entry.title}
                            </h4>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => openEditEntry(entry)}
                              className="p-2 rounded-lg bg-[#FFFFFF] hover:bg-[#FEF9C3] border-2 border-[#1E1E1E] text-[#1E1E1E] transition-colors"
                              title="Editar registro"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() =>
                                setConfirmDelete({
                                  type: 'entry',
                                  id: entry.id,
                                  label: entry.title
                                })
                              }
                              className="p-2 rounded-lg bg-[#FFFFFF] hover:bg-[#FFE4E6] border-2 border-[#1E1E1E] text-[#E11D48] transition-colors"
                              title="Excluir registro"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <p className="text-[15px] text-[#1E1E1E]/90 whitespace-pre-line leading-relaxed">
                          {entry.description}
                        </p>

                        {/* Fotos coladas no caderno estilo Polaroid + Fita adesiva */}
                        {entry.photos && entry.photos.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mt-7">
                            {entry.photos.map((photo, pIdx) => {
                              const tilt = getPolaroidTilt(
                                photo.id,
                                entryIdx + pIdx
                              );
                              return (
                                <figure
                                  key={photo.id}
                                  style={{ transform: `rotate(${tilt}deg)` }}
                                  className="polaroid-frame relative rounded-sm"
                                >
                                  {/* Pedaço de fita adesiva amarelada no topo */}
                                  <div
                                    className="washi-tape absolute -top-3 left-1/2 -translate-x-1/2 w-20 h-5 rotate-1 pointer-events-none"
                                    aria-hidden="true"
                                  />
                                  <img
                                    src={photo.dataUrl}
                                    alt={photo.caption || entry.title}
                                    className="w-full h-48 object-cover border border-[#1E1E1E]/25 bg-[#F6F3EB]"
                                  />
                                  {photo.caption && (
                                    <figcaption className="font-hand text-xl font-semibold text-[#1E1E1E] text-center pt-2.5 leading-snug">
                                      {photo.caption}
                                    </figcaption>
                                  )}
                                </figure>
                              );
                            })}
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          ) : (
            <div className="flex items-center justify-center min-h-[70vh] p-8 text-center">
              <div className="bg-[#FFFFFF] zine-card rounded-xl p-10">
                <FolderKanban className="w-10 h-10 text-[#1D4ED8] mx-auto mb-3" />
                <h2 className="text-xl font-bold text-[#1E1E1E]">
                  Crie seu primeiro projeto CAD
                </h2>
                <button
                  onClick={openNewProject}
                  className="mt-4 px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-bold zine-btn"
                >
                  Novo Projeto
                </button>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* --- MODAL: CRIAR / EDITAR PROJETO --- */}
      {showProjectModal && (
        <div className="no-print fixed inset-0 z-40 bg-[#1E1E1E]/40 flex items-center justify-center p-4">
          <div className="bg-[#F6F3EB] zine-card rounded-xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 bg-[#FDE047] border-b-2 border-[#1E1E1E] flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1E1E1E]">
                {editingProject ? 'Editar Projeto CAD' : 'Novo Projeto CAD'}
              </h3>
              <button
                onClick={() => setShowProjectModal(false)}
                className="p-1 rounded bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={saveProject} className="p-6 space-y-4">
              <div>
                <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                  Nome do Projeto *
                </label>
                <input
                  required
                  type="text"
                  value={projForm.name}
                  onChange={(e) =>
                    setProjForm({ ...projForm, name: e.target.value })
                  }
                  placeholder="Ex: Garra / Intake v1"
                  className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm placeholder:text-[#1E1E1E]/40 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Subsistema
                  </label>
                  <input
                    type="text"
                    value={projForm.subsystem}
                    onChange={(e) =>
                      setProjForm({ ...projForm, subsystem: e.target.value })
                    }
                    placeholder="Ex: Elevador Linear"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm placeholder:text-[#1E1E1E]/40 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Status (Carimbo)
                  </label>
                  <select
                    value={projForm.status}
                    onChange={(e) =>
                      setProjForm({ ...projForm, status: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  >
                    <option value="Em andamento">Em bancada</option>
                    <option value="Em revisão">Em revisão</option>
                    <option value="Concluído">Concluído</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Data de Início
                  </label>
                  <input
                    type="date"
                    value={projForm.startDate}
                    onChange={(e) =>
                      setProjForm({ ...projForm, startDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm font-mono-tech focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Previsão de Entrega
                  </label>
                  <input
                    type="date"
                    value={projForm.targetDate}
                    onChange={(e) =>
                      setProjForm({ ...projForm, targetDate: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm font-mono-tech focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                  Objetivo / Descrição Geral
                </label>
                <textarea
                  rows={3}
                  value={projForm.description}
                  onChange={(e) =>
                    setProjForm({ ...projForm, description: e.target.value })
                  }
                  placeholder="Descreva os requisitos do subsistema..."
                  className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm placeholder:text-[#1E1E1E]/40 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2.5 pt-3 border-t-2 border-dashed border-[#1E1E1E]/25">
                <button
                  type="button"
                  onClick={() => setShowProjectModal(false)}
                  className="px-4 py-2 rounded-lg bg-[#FFFFFF] text-[#1E1E1E] text-sm font-bold zine-btn"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-bold zine-btn"
                >
                  Salvar Projeto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL: CRIAR / EDITAR REGISTRO DIÁRIO + IA (POST-IT) --- */}
      {showEntryModal && (
        <div className="no-print fixed inset-0 z-40 bg-[#1E1E1E]/40 flex items-start sm:items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="bg-[#F6F3EB] zine-card rounded-xl w-full max-w-2xl my-4 sm:my-auto overflow-hidden">
            <div className="px-6 py-4 bg-[#1E1E1E] text-[#F6F3EB] border-b-2 border-[#1E1E1E] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#FDE047]" />
                <h3 className="text-base font-bold">
                  {editingEntry ? 'Editar Registro CAD' : 'Nova Anotação de Bancada'}
                </h3>
              </div>
              <button
                onClick={() => setShowEntryModal(false)}
                className="p-1 rounded bg-[#F6F3EB] text-[#1E1E1E] border border-[#1E1E1E]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={saveEntry}
              className="p-6 space-y-5 max-h-[82vh] overflow-y-auto"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="sm:col-span-2">
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Título da Etapa *
                  </label>
                  <input
                    required
                    type="text"
                    value={entryForm.title}
                    onChange={(e) =>
                      setEntryForm({ ...entryForm, title: e.target.value })
                    }
                    placeholder="Ex: Suporte do servo e folga das engrenagens"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm placeholder:text-[#1E1E1E]/40 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Data *
                  </label>
                  <input
                    required
                    type="date"
                    value={entryForm.date}
                    onChange={(e) =>
                      setEntryForm({ ...entryForm, date: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm font-mono-tech focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Versão CAD
                  </label>
                  <input
                    type="text"
                    value={entryForm.version}
                    onChange={(e) =>
                      setEntryForm({ ...entryForm, version: e.target.value })
                    }
                    placeholder="v1.4"
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1D4ED8] font-bold text-sm font-mono-tech focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div>
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Horas (h)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    value={entryForm.hours}
                    onChange={(e) =>
                      setEntryForm({ ...entryForm, hours: e.target.value })
                    }
                    className="w-full px-3.5 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#059669] font-bold text-sm font-mono-tech focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  />
                </div>
                <div className="col-span-2 sm:col-span-1">
                  <label className="block font-mono-tech text-xs font-bold uppercase text-[#1E1E1E] mb-1.5">
                    Projeto
                  </label>
                  <select
                    value={entryForm.projectId}
                    onChange={(e) =>
                      setEntryForm({ ...entryForm, projectId: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                  >
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Descrição + IA Melhoradora (Estilo Post-it) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="font-mono-tech text-xs font-bold uppercase text-[#1E1E1E]">
                    Anotações do Dia
                  </label>
                  <span className="font-hand text-lg font-bold text-[#E11D48] inline-flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5" />
                    Revisar anotação (IA)
                  </span>
                </div>
                <textarea
                  rows={4}
                  value={entryForm.description}
                  onChange={(e) =>
                    setEntryForm({ ...entryForm, description: e.target.value })
                  }
                  placeholder="Escreva do seu jeito... Ex: hoje mudei a chapa da garra porque estava raspando no trilho e aliviei peso com furos hexagonais."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FFFFFF] border-2 border-[#1E1E1E] text-[#1E1E1E] text-sm leading-relaxed placeholder:text-[#1E1E1E]/40 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]"
                />

                {/* 3 Modos Rápidos da IA */}
                <div className="flex flex-wrap items-center gap-2 bg-[#EFEAE0] border-2 border-[#1E1E1E] rounded-lg p-2.5">
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => handleRunAI('portfolio')}
                    className="px-3 py-1.5 rounded bg-[#E11D48] hover:bg-[#BE123C] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 zine-btn"
                  >
                    {aiLoading && aiMode === 'portfolio' ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5" />
                    )}
                    Portfólio FTC
                  </button>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => handleRunAI('technical')}
                    className="px-3 py-1.5 rounded bg-[#FFFFFF] hover:bg-[#FDE047] disabled:opacity-50 text-[#1E1E1E] text-xs font-bold zine-btn"
                  >
                    {aiLoading && aiMode === 'technical'
                      ? 'Gerando...'
                      : 'Mais Técnico'}
                  </button>
                  <button
                    type="button"
                    disabled={aiLoading}
                    onClick={() => handleRunAI('bullets')}
                    className="px-3 py-1.5 rounded bg-[#FFFFFF] hover:bg-[#FDE047] disabled:opacity-50 text-[#1E1E1E] text-xs font-bold zine-btn"
                  >
                    {aiLoading && aiMode === 'bullets'
                      ? 'Resumindo...'
                      : 'Resumir em Tópicos'}
                  </button>
                </div>

                {aiError && (
                  <p className="text-xs font-bold text-[#E11D48] flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" />
                    {aiError}
                  </p>
                )}

                {/* Sugestão da IA em Bloco Post-it */}
                {aiSuggestion && (
                  <div className="postit-note rounded-sm p-4 space-y-3 relative">
                    <div
                      className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 -rotate-1 pointer-events-none"
                      aria-hidden="true"
                    />
                    <div className="flex items-center justify-between gap-2 border-b border-dashed border-[#1E1E1E]/30 pb-2">
                      <span className="font-hand text-xl font-bold text-[#1E1E1E] flex items-center gap-1.5">
                        <Sparkles className="w-4 h-4 text-[#E11D48]" />
                        Post-it da IA (sugestão)
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAiSuggestion('')}
                          className="px-2.5 py-1 rounded bg-[#FFFFFF] text-[#1E1E1E] text-xs font-bold border-2 border-[#1E1E1E] flex items-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Descartar
                        </button>
                        <button
                          type="button"
                          onClick={acceptAiSuggestion}
                          className="px-3 py-1 rounded bg-[#059669] text-white font-bold text-xs border-2 border-[#1E1E1E] flex items-center gap-1 shadow-[2px_2px_0px_#1E1E1E]"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Usar Texto
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#1E1E1E] whitespace-pre-line leading-relaxed font-medium">
                      {aiSuggestion}
                    </p>
                  </div>
                )}
              </div>

              {/* Upload de Fotos / Polaroids */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="font-mono-tech text-xs font-bold uppercase text-[#1E1E1E]">
                    Fotos e Prints (Polaroids)
                  </label>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3 py-1.5 rounded bg-[#FFFFFF] hover:bg-[#FDE047] text-[#1E1E1E] text-xs font-bold flex items-center gap-1.5 zine-btn"
                  >
                    <Upload className="w-3.5 h-3.5 text-[#1D4ED8]" />
                    Colar Fotos
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </div>

                {entryForm.photos.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {entryForm.photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="relative bg-[#FFFFFF] border-2 border-[#1E1E1E] p-2 shadow-[3px_3px_0px_#1E1E1E]"
                      >
                        <img
                          src={photo.dataUrl}
                          alt="Preview"
                          className="w-full h-32 object-cover border border-[#1E1E1E]/20"
                        />
                        <button
                          type="button"
                          onClick={() => removePhoto(photo.id)}
                          className="absolute -top-2 -right-2 p-1 rounded-full bg-[#E11D48] text-white border-2 border-[#1E1E1E]"
                          title="Remover foto"
                        >
                          <X className="w-3 h-3" />
                        </button>
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) =>
                            updatePhotoCaption(photo.id, e.target.value)
                          }
                          placeholder="Legenda manuscrita..."
                          className="w-full mt-2 px-2 py-1 font-hand text-lg text-center bg-[#F6F3EB] border border-dashed border-[#1E1E1E]/40 text-[#1E1E1E] placeholder:text-[#1E1E1E]/40 focus:outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t-2 border-dashed border-[#1E1E1E]/25">
                <button
                  type="button"
                  onClick={() => setShowEntryModal(false)}
                  className="px-4 py-2 rounded-lg bg-[#FFFFFF] text-[#1E1E1E] text-sm font-bold zine-btn"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-bold zine-btn"
                >
                  Salvar no Caderno
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MODAL DE CONFIRMAÇÃO DE EXCLUSÃO --- */}
      {confirmDelete && (
        <div className="no-print fixed inset-0 z-50 bg-[#1E1E1E]/40 flex items-center justify-center p-4">
          <div className="bg-[#F6F3EB] zine-card rounded-xl p-6 w-full max-w-sm">
            <h3 className="text-base font-bold text-[#1E1E1E] mb-1.5">
              Arrancar página?
            </h3>
            <p className="text-sm text-[#1E1E1E]/80 mb-5 leading-relaxed">
              Tem certeza que deseja excluir{' '}
              <span className="font-bold text-[#E11D48]">
                "{confirmDelete.label}"
              </span>
              ? Esta ação não pode ser desfeita.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg bg-[#FFFFFF] text-[#1E1E1E] text-sm font-bold zine-btn"
              >
                Cancelar
              </button>
              <button
                onClick={executeDelete}
                className="px-4 py-2 rounded-lg bg-[#E11D48] text-white text-sm font-bold zine-btn"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- VISUALIZAÇÃO E IMPRESSÃO DO DOSSIÊ PDF (ESTILO MAKER ZINE) --- */}
      {showReportPreview && activeProject && (
        <div className="fixed inset-0 z-50 bg-[#EFEAE0] overflow-y-auto p-4 sm:p-8 print:static print:bg-white print:p-0">
          {/* Barra de Controle (Oculta ao imprimir) */}
          <div className="no-print max-w-4xl mx-auto mb-5 flex flex-wrap items-center justify-between gap-3 bg-[#F6F3EB] zine-card rounded-xl p-4">
            <div>
              <h3 className="text-sm font-bold text-[#1E1E1E]">
                Pré-visualização do Dossiê de Engenharia (PDF)
              </h3>
              <p className="text-xs font-mono-tech text-[#1E1E1E]/70">
                Clique em Gerar PDF e escolha "Salvar como PDF".
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowReportPreview(false)}
                className="px-3.5 py-2 rounded-lg bg-[#FFFFFF] text-[#1E1E1E] text-sm font-bold zine-btn"
              >
                Fechar
              </button>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-lg bg-[#1D4ED8] text-white text-sm font-bold flex items-center gap-1.5 zine-btn"
              >
                <Printer className="w-4 h-4" />
                Gerar PDF
              </button>
            </div>
          </div>

          {/* Folha do Dossiê */}
          <div className="pdf-sheet paper-grid-bg max-w-4xl mx-auto text-[#1E1E1E] zine-card rounded-xl p-8 sm:p-12 print:border-0 print:shadow-none print:rounded-none relative">
            <header className="relative bg-[#FFFFFF] border-2 border-[#1E1E1E] rounded-lg p-6 mb-6 shadow-[4px_4px_0px_#1E1E1E] page-break-inside-avoid">
              <div className="washi-tape absolute -top-2.5 left-8 w-24 h-5 -rotate-2 pointer-events-none" />
              <div className="washi-tape absolute -top-2.5 right-10 w-20 h-5 rotate-2 pointer-events-none" />

              <div className="flex items-start justify-between flex-wrap gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-lg bg-[#1E1E1E] text-[#FDE047] border-2 border-[#1E1E1E] shadow-[3px_3px_0px_#E11D48] flex items-center justify-center shrink-0">
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-mono-tech text-[11px] uppercase tracking-[0.18em] text-[#E11D48] font-bold">
                      CodeTech FTC · Engineering Notebook
                    </p>
                    <h1 className="text-3xl font-bold text-[#1E1E1E] mt-1 tracking-tight">
                      <span className="marker-highlight">
                        {activeProject.name}
                      </span>
                    </h1>
                    <p className="font-hand text-xl text-[#1D4ED8] font-bold mt-0.5">
                      Subsistema: {activeProject.subsystem || 'Geral'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`stamp-badge text-xs px-3 py-1 rounded ${
                      STATUS_STYLES[activeProject.status] ||
                      STATUS_STYLES['Em bancada']
                    }`}
                  >
                    {STATUS_STAMP_LABEL[activeProject.status] ||
                      activeProject.status}
                  </span>
                  <div className="text-right text-[11px] font-mono-tech text-[#1E1E1E] bg-[#F6F3EB] border-2 border-[#1E1E1E] rounded px-3 py-2 space-y-0.5">
                    <p>
                      <strong>Início:</strong>{' '}
                      {formatDateBR(activeProject.startDate)}
                    </p>
                    <p>
                      <strong>Horas CAD:</strong>{' '}
                      <span className="text-[#1D4ED8] font-bold">
                        {totalHoursProject.toFixed(1)}h
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {activeProject.description && (
                <p className="mt-4 text-sm text-[#1E1E1E]/90 leading-relaxed bg-[#F6F3EB] border-2 border-dashed border-[#1E1E1E]/35 rounded p-3.5">
                  {activeProject.description}
                </p>
              )}
            </header>

            <div className="space-y-6">
              {chronologicalEntries.map((entry, idx) => (
                <section
                  key={entry.id}
                  className="bg-[#FFFFFF] border-2 border-[#1E1E1E] rounded-lg p-5 shadow-[3px_3px_0px_#1E1E1E]"
                >
                  <div className="flex items-center justify-between flex-wrap gap-2 border-b-2 border-dashed border-[#1E1E1E]/25 pb-3 mb-3 page-break-inside-avoid">
                    <h2 className="text-base font-bold text-[#1E1E1E] flex items-center gap-2">
                      <span className="font-mono-tech text-xs bg-[#FDE047] border border-[#1E1E1E] px-2 py-0.5 rounded font-bold">
                        #{String(idx + 1).padStart(2, '0')}
                      </span>
                      {entry.title}
                    </h2>
                    <div className="flex items-center gap-2 text-xs font-mono-tech text-[#1E1E1E]">
                      <span>{formatDateBR(entry.date)}</span>
                      <span className="px-2 py-0.5 rounded bg-[#EFF6FF] text-[#1D4ED8] border border-[#1D4ED8] font-bold">
                        {entry.version}
                      </span>
                      <span className="font-bold text-[#059669]">
                        {Number(entry.hours || 0).toFixed(1)}h
                      </span>
                    </div>
                  </div>

                  <FormattedDescription text={entry.description} />

                  {entry.photos && entry.photos.length > 0 && (
                    <div className="grid grid-cols-2 gap-5 mt-6 pt-2 page-break-inside-avoid">
                      {entry.photos.map((photo, pIdx) => (
                        <figure
                          key={photo.id}
                          style={{
                            transform: `rotate(${getPolaroidTilt(
                              photo.id,
                              idx + pIdx
                            )}deg)`
                          }}
                          className="pdf-polaroid page-break-inside-avoid relative border-2 border-[#1E1E1E] p-2.5 bg-[#FFFFFF] shadow-[3px_3px_0px_#1E1E1E] mt-2"
                        >
                          <div className="washi-tape absolute -top-2.5 left-1/2 -translate-x-1/2 w-16 h-4 rotate-1 pointer-events-none z-10" />
                          <img
                            src={photo.dataUrl}
                            alt={photo.caption || entry.title}
                            className="w-full h-44 object-contain bg-[#F6F3EB] border border-[#1E1E1E]/20"
                          />
                          {photo.caption && (
                            <figcaption className="font-hand text-lg text-[#1E1E1E] text-center pt-1.5 font-semibold leading-snug">
                              {photo.caption}
                            </figcaption>
                          )}
                        </figure>
                      ))}
                    </div>
                  )}
                </section>
              ))}
            </div>

            <footer className="mt-8 pt-4 border-t-2 border-[#1E1E1E] flex justify-between items-center text-[11px] font-mono-tech text-[#1E1E1E]/80">
              <span>Diário CAD · CodeTech FTC</span>
              <span>Gerado em {new Date().toLocaleDateString('pt-BR')}</span>
            </footer>
          </div>
        </div>
      )}
    </div>
  );
}
