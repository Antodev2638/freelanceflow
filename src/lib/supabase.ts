import { createClient } from "@supabase/supabase-js";

// Vite charge automatiquement les variables depuis ton fichier .env ou .env.local
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Sécurité : on vérifie que les clés sont bien chargées
if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    "Erreur : Les variables d'environnement Supabase sont manquantes !"
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
