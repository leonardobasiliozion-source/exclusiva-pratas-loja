import { createClient } from '@supabase/supabase-js';

// No ambiente de preview do AI Studio, import.meta.env pode não estar definido.
// Usamos valores hardcoded como fallback para o preview funcionar.
const SUPABASE_URL = 'https://piphcpdtzfxqqnafhdmu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_mvmNxjiQMbyuH8RNOmr-yA_Y84q9QEO';

let clientUrl = SUPABASE_URL;
let clientKey = SUPABASE_ANON_KEY;

try {
  // Tenta ler do ambiente Vite, se disponível
  // Cast explícito para evitar erros de TS (Property 'env' does not exist on type 'ImportMeta')
  const meta = import.meta as any;
  if (meta && meta.env) {
    if (meta.env.VITE_SUPABASE_URL) {
      clientUrl = meta.env.VITE_SUPABASE_URL;
    }
    if (meta.env.VITE_SUPABASE_ANON_KEY) {
      clientKey = meta.env.VITE_SUPABASE_ANON_KEY;
    }
  }
} catch (error) {
  console.warn('Ambiente de preview detectado, usando configurações manuais.');
}

// Cria o cliente. Se as chaves forem inválidas, as chamadas retornarão erro,
// mas o app não travará na inicialização (tela branca).
export const supabase = createClient(clientUrl, clientKey);