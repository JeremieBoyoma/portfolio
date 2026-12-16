"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export type Theme = "dark" | "light";
export type Accent = "red" | "gold" | "blue" | "purple";
export type Language = "fr" | "en";

export const accentOptions: { value: Accent; label: string; color: string }[] = [
  { value: "red", label: "Rouge", color: "#E63946" },
  { value: "gold", label: "Or", color: "#D4AF37" },
  { value: "blue", label: "Bleu", color: "#3B82F6" },
  { value: "purple", label: "Violet", color: "#9B5DE5" },
];

export function isAccent(value: unknown): value is Accent {
  return value === "red" || value === "gold" || value === "blue" || value === "purple";
}

const translations: Record<string, string> = {
  "Navigation principale": "Main navigation",
  "Projets": "Projects",
  "Services": "Services",
  "Journal": "Journal",
  "Contact": "Contact",
  "Parlons de votre projet": "Let's discuss your project",
  "Fermer le menu": "Close menu",
  "Ouvrir le menu": "Open menu",
  "Mode clair": "Light mode",
  "Mode sombre": "Dark mode",
  "Langue : français": "Language: French",
  "Langue : anglais": "Language: English",
  "Couleur d’accent": "Accent color",
  "Couleur du site": "Site color",
  "Choisissez la couleur d’accent utilisée sur tout le site.": "Choose the accent color used across the site.",
  "Enregistrer la couleur": "Save color",
  "Enregistrement…": "Saving…",
  "Couleur enregistrée.": "Color saved.",
  "Impossible de charger la couleur du site.": "Unable to load the site color.",
  "Impossible d’enregistrer la couleur.": "Unable to save the color.",
  "Rouge": "Red",
  "Or": "Gold",
  "Bleu": "Blue",
  "Violet": "Purple",
  "Designer & développeur indépendant": "Independent designer & developer",
  "Administration": "Admin",
  "Tous droits réservés": "All rights reserved",
  "Designer indépendant · Paris & partout": "Independent designer · Paris & worldwide",
  "Designer": "Designer",
  "digital.": "digital.",
  "expertises": "specialties",
  "Un aperçu de mon univers créatif": "A glimpse of my creative world",
  "Disponible pour de nouveaux projets": "Available for new projects",
  "Des idées": "Ideas",
  "qui": "that",
  "prennent": "take",
  "forme.": "shape.",
  "Je conçois des identités et des expériences digitales singulières pour les marques qui veulent laisser une empreinte.": "I create distinctive brand identities and digital experiences for brands that want to make a lasting impression.",
  "Démarrer un projet": "Start a project",
  "Explorer mes projets": "Explore my work",
  "Disponible pour de nouveaux projets — 2025": "Available for new projects — 2025",
  "Design avec intention": "Design with intention",
  "Depuis 2018": "Since 2018",
  "Défiler vers le bas": "Scroll down",
  "01 / À propos": "01 / About",
  "Je transforme les idées ambitieuses en": "I turn ambitious ideas into",
  "expériences claires, sensibles et mémorables.": "clear, thoughtful, and memorable experiences.",
  "Indépendant par choix, créatif par nature. J’accompagne les équipes de la première intuition jusqu’au dernier pixel, avec une attention constante au détail.": "Independent by choice and creative by nature. I guide teams from the first idea to the final pixel, with constant attention to detail.",
  "années d'expérience": "years of experience",
  "projets livrés": "projects delivered",
  "pays touchés": "countries reached",
  "02 / Sélection": "02 / Selected work",
  "Projets choisis": "Selected projects",
  "Tous les projets": "All projects",
  "03 / Services": "03 / Services",
  "Un partenaire,": "One partner,",
  "plusieurs": "many",
  "terrains de jeu.": "ways to play.",
  "Une collaboration simple et directe, de la stratégie à la mise en ligne.": "A straightforward collaboration, from strategy to launch.",
  "Votre prochain chapitre": "Your next chapter",
  "Et si on faisait": "What if we made",
  "du": "something",
  "beau travail": "beautiful",
  "Le travail": "Work",
  "parle.": "speaks.",
  "Projets sélectionnés · 2022—2025": "Selected projects · 2022—2025",
  "Des idées singulières façonnées en identités, expériences et produits digitaux.": "Distinctive ideas shaped into identities, experiences, and digital products.",
  "Tous": "All",
  "Rechercher un projet": "Search projects",
  "Aucun projet ne correspond à votre recherche.": "No projects match your search.",
  "Services · Collaboration sur mesure": "Services · Tailored collaboration",
  "De l'idée": "From idea",
  "au réel.": "to reality.",
  "Chaque projet est unique. Voici les expertises que je réunis pour faire avancer le vôtre — avec transparence, soin et exigence.": "Every project is unique. Here are the skills I bring together to move yours forward—with transparency, care, and precision.",
  "Stratégie, création et accompagnement inclus.": "Strategy, creation, and guidance included.",
  "Demander un devis pour": "Request a quote for",
  "Le paiement en ligne est disponible après configuration de Stripe et de services tarifés en base de données. Pour un devis personnalisé,": "Online payment is available once Stripe and priced services are configured. For a tailored quote,",
  "écrivez-moi": "get in touch",
  "Notes & réflexions": "Notes & reflections",
  "L’atelier": "The open",
  "ouvert.": "studio.",
  "Les articles détaillés et les commentaires seront activés avec le CMS et le stockage de contenu.": "Full articles and comments will be enabled with the CMS and content storage.",
  "← Retour au journal": "← Back to journal",
  "Chaque projet commence par une question. Avant les formes, les couleurs ou les lignes de code, il y a l’envie de comprendre ce qui rend une marque profondément elle-même.": "Every project starts with a question. Before shapes, colors, or lines of code, there is a desire to understand what makes a brand truly itself.",
  "Le travail de création consiste souvent à enlever le superflu pour révéler ce qui compte. C’est dans cet espace, entre intention et expression, que naissent les expériences mémorables.": "Creative work often means removing the unnecessary to reveal what matters. Memorable experiences are born in that space between intention and expression.",
  "À votre écoute": "Here to listen",
  "Une idée": "An idea",
  "en tête ?": "in mind?",
  "Racontez-moi où vous voulez aller. Je reviens vers vous sous deux jours ouvrés pour en parler.": "Tell me where you want to go. I’ll get back to you within two business days to talk it through.",
  "Paris, France · Disponible partout": "Paris, France · Available worldwide",
  "Carte de Paris": "Map of Paris",
  "Espace client": "Client portal",
  "Bonjour": "Hello",
  "Votre compte est prêt. Les commandes, fichiers, factures et messages seront disponibles lorsque le portail client sera activé.": "Your account is ready. Orders, files, invoices, and messages will be available when the client portal is enabled.",
  "Paiement transmis": "Payment submitted",
  "Merci pour votre confiance.": "Thank you for your trust.",
  "Stripe confirme le paiement de façon sécurisée. La commande sera enregistrée après réception du webhook.": "Stripe securely confirms your payment. The order will be recorded once the webhook is received.",
  "Retour à l’accueil": "Back to home",
  "Espace sécurisé": "Secure area",
  "Connectez-vous avec les identifiants administrateur configurés sur le serveur.": "Sign in with the administrator credentials configured on the server.",
  "Espace privé · ": "Private area · ",
  "Commandes": "Orders",
  "Messages à traiter": "Messages to review",
  "Les commandes confirmées par Stripe apparaîtront ici.": "Orders confirmed by Stripe will appear here.",
  "Les messages reçus apparaîtront ici dès qu'une boîte de réception admin sera disponible.": "Messages will appear here once an admin inbox is available.",
  "La gestion des projets, messages, témoignages et articles n'est pas encore disponible ici ; seuls les réglages de couleur peuvent être modifiés.": "Projects, messages, testimonials, and articles cannot be managed here yet; only color settings can be changed.",
  "Commandes récentes": "Recent orders",
  "Messages": "Messages",
  "Votre nom": "Your name",
  "Nom complet": "Full name",
  "Votre email": "Your email",
  "nom@exemple.com": "name@example.com",
  "Sujet": "Subject",
  "Votre message": "Your message",
  "Quelques mots sur votre idée...": "A few words about your idea...",
  "Envoyer le message": "Send message",
  "Envoi...": "Sending...",
  "Merci, votre message a bien été envoyé.": "Thank you, your message has been sent.",
  "Une erreur est survenue. Réessayez dans quelques instants.": "Something went wrong. Please try again shortly.",
  "Adresse email": "Email address",
  "Mot de passe": "Password",
  "Connexion...": "Signing in...",
  "Se connecter": "Sign in",
  "Déconnexion": "Sign out",
  "Commander": "Order",
  "Identité visuelle": "Visual identity",
  "Digital & UI/UX": "Digital & UI/UX",
  "Branding": "Branding",
  "Une identité éditoriale audacieuse pour une maison de création contemporaine.": "A bold editorial identity for a contemporary creative house.",
  "Une expérience digitale sur mesure, pensée autour du mouvement et de la matière.": "A tailored digital experience built around movement and material.",
  "L'expression sensible d'une marque engagée pour un art de vivre plus vert.": "A thoughtful expression of a brand committed to a greener way of life.",
  "Identité & branding": "Identity & branding",
  "Stratégie, logo et univers de marque.": "Strategy, logo, and brand world.",
  "Design UI/UX": "UI/UX design",
  "Des expériences digitales utiles et distinctives.": "Useful and distinctive digital experiences.",
  "Développement web": "Web development",
  "Des sites rapides, accessibles et sur mesure.": "Fast, accessible, tailored websites.",
  "Direction artistique": "Art direction",
  "Une vision créative cohérente de bout en bout.": "A cohesive creative vision from start to finish.",
  "À partir de 900 €": "From €900",
  "À partir de 1 200 €": "From €1,200",
  "À partir de 1 800 €": "From €1,800",
  "Sur devis": "On request",
  "Projet": "Project",
  "La simplicité est une décision, pas une absence.": "Simplicity is a decision, not an absence.",
  "Construire une identité qui traverse le temps.": "Building an identity that stands the test of time.",
  "Ce que la matière peut apporter au web.": "What material can bring to the web.",
  "Process": "Process",
  "Design": "Design",
  "Digital": "Digital",
  "Journal · Notes & réflexions": "Journal · Notes & reflections",
  "Contact · À votre écoute": "Contact · Here to listen",
  "IDENTITÉ · DIGITAL · WEB": "IDENTITY · DIGITAL · WEB",
  "Le paiement est indisponible.": "Payment is unavailable.",
  "Impossible de commander": "Unable to order",
  "Email ou mot de passe invalide.": "Invalid email or password.",
  "Connexion impossible.": "Unable to sign in.",
};

export function translate(text: string, language: Language): string {
  return language === "en" ? translations[text] ?? text : text;
}

type Preferences = {
  theme: Theme;
  accent: Accent;
  language: Language;
  setTheme: (theme: Theme) => void;
  setAccent: (accent: Accent) => void;
  setLanguage: (language: Language) => void;
  t: (text: string) => string;
};

const PreferencesContext = createContext<Preferences | null>(null);

export function SitePreferencesProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [accent, setAccent] = useState<Accent>("red");
  const [language, setLanguage] = useState<Language>("fr");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("site-preferences-v2");
    const legacy = saved ? null : localStorage.getItem("site-preferences");
    const stored = saved ?? legacy;
    if (stored) {
      const preferences = JSON.parse(stored) as Partial<Pick<Preferences, "theme" | "language">> | null;
      if (preferences && typeof preferences === "object") {
        if (saved && (preferences.theme === "dark" || preferences.theme === "light")) setTheme(preferences.theme);
        if (preferences.language === "fr" || preferences.language === "en") setLanguage(preferences.language);
      }
    }
    setReady(true);
  }, []);

  useEffect(() => {
    let active = true;
    const loadAccent = async () => {
      try {
        const response = await fetch("/api/site-settings/accent");
        if (!response.ok) throw new Error(`Accent request failed with status ${response.status}`);
        const data: unknown = await response.json();
        if (!data || typeof data !== "object" || !("accent" in data) || !isAccent(data.accent)) {
          throw new Error("Accent response was invalid");
        }
        if (active) setAccent(data.accent);
      } catch (error) {
        console.error("Could not load the site accent", error);
      }
    };
    void loadAccent();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.accent = accent;
    document.documentElement.lang = language;
    if (ready) localStorage.setItem("site-preferences-v2", JSON.stringify({ theme, language }));
  }, [theme, accent, language, ready]);

  const value = { theme, accent, language, setTheme, setAccent, setLanguage, t: (text: string) => translate(text, language) };
  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function useSitePreferences() {
  const preferences = useContext(PreferencesContext);
  if (!preferences) throw new Error("useSitePreferences must be used inside SitePreferencesProvider");
  return preferences;
}

export function LocalizedText({ french, english }: { french: string; english?: string }) {
  const { language, t } = useSitePreferences();
  return <>{english && language === "en" ? english : t(french)}</>;
}

export function PreferenceControls() {
  const { theme, language, setTheme, setLanguage, t } = useSitePreferences();
  return (
    <div className="preference-controls">
      <button
        type="button"
        className="preference-button"
        aria-label={theme === "dark" ? t("Mode clair") : t("Mode sombre")}
        title={theme === "dark" ? t("Mode clair") : t("Mode sombre")}
        onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      >{theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}</button>
      <button
        type="button"
        className="preference-button px-2"
        aria-label={language === "fr" ? t("Langue : anglais") : t("Langue : français")}
        title={language === "fr" ? t("Langue : anglais") : t("Langue : français")}
        onClick={() => setLanguage(language === "fr" ? "en" : "fr")}
      >{language.toUpperCase()}</button>
    </div>
  );
}
