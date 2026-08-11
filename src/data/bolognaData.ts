import { NeighborhoodInfo, HelpCategory } from '../types';

export const LOGO_URL = "https://lh3.googleusercontent.com/aida/AP1WRLsGRb-M4qDymcB1Hm5m_l6DJ7tThRucbWhuO7TTHw-LCLhL8LE-ZZdenOw7TmEjvogGCKgg0_kjR7MUdppAALZ2PbG9IJsGq77-sVLVZB_pHQSmNaTVSp4aFXbbkIgnDifERJDlX9H2WSm8yOkbkQ9LaLltRlROohr1aJa4zSqWBXUMMrRVIDEXTQRxH8_VuHebXbsUFoJkpRyTzLc2mbqQ074jbDMM_tgvyh8BIleFDc2ZJ09sTVKg3_8r";

export const HERO_IMAGE_URL = "https://lh3.googleusercontent.com/aida-public/AB6AXuDZLeqxdVVGKBhdV9nhq-pOWakaqHShc-OS-Razh6uaUbFAGQw7tXT9RGpwR_B5x77kDYBx1zs_oBBB_O2xlqO6TLl3UmknswecobLbbXWuqNcgOhLhWP5lUDwGVPZu7jADiRNOUqN_t2yAyRmTSFJxw_yXHo2eVCg_Qd6fSk5FRYLmdyERyhayEm1sQ6g74gRbYegRMGh9-sCVq17CbZOxpWvRMmImSZBGzzxE8t5vUXudca13pGeEqQ";

export const ETHICS_IMAGE_URL = "https://lh3.googleusercontent.com/aida-public/AB6AXuB6N_YSYdZ_npYHvKlxV16LO_kaon1LPihZSulTv2gFhNyH0wXUI47uPFceTXQpvQKJOGUzzQdnIt3gUrBoj5VAxKRsH7tpS4SNQqA9mqBam5wLYJ27wv-1hwZmRQ9yS3iKSqdqIHRjNC_4_Mr3IMKGo-m1Rq3udHuCLQ4A--CNIBQnUZvQhsJKiawZ3gPLH_XKooWrXg8G_ZXxTLldM8ZMRe0GYkwS_WWZyvG8XIQjfXqvlu6oqJyisw";

export const BOLOGNINA_IMAGE = "https://lh3.googleusercontent.com/aida-public/AB6AXuDY26Uxxln47UXB5heo0CrcsGs1BpWeHMZyI44SeSM2xkxm9Y3ltvb2cD316lE44qdW93GgG8e7kyVTsw_oBBVGYfzuAG0qMUJ3cSKra_2rDlDAu1Uee0acU_SMATtBBx1zf88oqY9XPWVDOf704T14kx7qbLmFVWTpaSEbv0zDiPx2vT49lgi8YmlJWlXvxNi82a8r1ttYDP8O_1sEdVB-itDnOzJ2SWLwYb1fHfmdsQ5LBOmNOTkRmA";

export const SARAGOZZA_IMAGE = "https://lh3.googleusercontent.com/aida-public/AB6AXuAoggBddu5cnJ3qMS5GQ1TV0lFwG3dr7DbjheITDqtn90DyFck5l6GvS9Vbu3zzPL9hLWOaa9GZal2MtWtwyYX--8RfKjm0RgGaV3EHlIgi-3ry4tfndVjOpweZ0Z1JAsFUEZMI-J33fBL9Jy0in3-K5STZZdZmjuwKXZYd-JmEk2keyoGbJwW_F_vUkyOyg3jqPsK3Yq5YHOwI3jgz-sm_EJKR3A9kszY6kfSUFdi4UUOOby8O44QV1A";

export const MURRI_IMAGE = "https://lh3.googleusercontent.com/aida-public/AB6AXuCb41H31TFoBzALSi9xmtS8mT7EJeiGXusgGDpao3WzovYFHTwFdWPnq0DyvitpwNJz225-bLOewQFpuszqqrhlfb3tyqil-zUYiIJB5LzdMitwRDmdE3VVM52PZa3eY7W8gKClMSAHycbHwoi4XZFBcdp8HR2qMt9_LGEo9UnpN5XwSKcmIPia4JAQnJbSqkTT56Oxs5I05vc64W7XofV4jfGKl29ZgX3eiiAkhMSAs0L_MCMPWwRs3w";

export const BOLOGNA_NEIGHBORHOODS: NeighborhoodInfo[] = [
  {
    id: "bolognina",
    name: "Bolognina",
    activeNeighbors: 342,
    imageUrl: BOLOGNINA_IMAGE,
    description: "Quartiere dinamico e multiculturale a nord della stazione. Fortissima tradizione di cooperazione di vicinato.",
    popularCategories: ["Spesa a domicilio", "Piccoli traslochi", "Compagnia anziani", "Riparazioni veloci"],
    recentRequestsCount: 18
  },
  {
    id: "saragozza",
    name: "Saragozza",
    activeNeighbors: 289,
    imageUrl: SARAGOZZA_IMAGE,
    description: "Ai piedi del Portico di San Luca, quartiere residenziale attivo con molti studenti e famiglie felici di collaborare.",
    popularCategories: ["Ripetizioni & Studio", "Cura animali", "Montaggio mobili", "Supporto digitale"],
    recentRequestsCount: 14
  },
  {
    id: "murri",
    name: "Murri",
    activeNeighbors: 415,
    imageUrl: MURRI_IMAGE,
    description: "Vicina ai Giardini Margherita, community solidale focalizzata su assistenza familiare, giardino e mobilità verde.",
    popularCategories: ["Giardinaggio", "Ritiro pacchi", "Caregiving leggero", "Dog sitting"],
    recentRequestsCount: 22
  },
  {
    id: "san-donato",
    name: "San Donato / Fiera",
    activeNeighbors: 210,
    imageUrl: "https://images.unsplash.com/photo-1516483638261-f4dbaf036963?auto=format&fit=crop&w=600&q=80",
    description: "Zona moderna e polo universitario/fieristico, ideale per scambi rapidi di competenze tecnologiche e logistica.",
    popularCategories: ["Supporto PC & Smartphone", "Passaggi auto etici", "Stampa documenti"],
    recentRequestsCount: 9
  },
  {
    id: "santo-stefano",
    name: "Santo Stefano / Centro",
    activeNeighbors: 312,
    imageUrl: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80",
    description: "Nel cuore delle Sette Chiese, una rete di vicini attenta alla conservazione, aiuto domestico e vicinato attivo.",
    popularCategories: ["Ritiro medicine", "Spesa biologica", "Custodia chiavi"],
    recentRequestsCount: 16
  },
  {
    id: "porto-saragozza",
    name: "Porto - Pratello",
    activeNeighbors: 275,
    imageUrl: "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?auto=format&fit=crop&w=600&q=80",
    description: "Area vivace e storica con un forte spirito di comunità, mercati rionali e solidarietà di quartiere.",
    popularCategories: ["Cura piante", "Aiuto cucina e eventi", "Riuso e baratto"],
    recentRequestsCount: 11
  }
];

export const HELP_CATEGORIES: HelpCategory[] = [
  { id: "spesa",       label: "Spesa & Farmacia",        icon: "shopping_cart",    desc: "Ritiro spesa, farmaci o generi alimentari" },
  { id: "lavori",      label: "Piccola Manutenzione",    icon: "build",            desc: "Montaggio mobili, riparazioni, idraulica semplice" },
  { id: "tecnologia",  label: "Assistenza Digitale",     icon: "devices",          desc: "Configurazione SPID, smartphone, PC, stampanti" },
  { id: "animali",     label: "Pet Sitting",             icon: "pets",             desc: "Passeggiate cani, visita gatti, custodia temporanea" },
  { id: "compagnia",   label: "Compagnia & Commissioni", icon: "volunteer_activism", desc: "Accompagnamento visite, passeggiate, commissioni" },
  { id: "trasporti",   label: "Piccoli Trasporti",       icon: "local_shipping",   desc: "Aiuto con valigie, ritiro pacchi ingombranti" },
];
