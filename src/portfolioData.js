import cover1 from './assets/Project Covers/cover1-opt.jpg';
import cover2 from './assets/Project Covers/allerly-opt.jpg';

export const projects = [
  {
    title: "StudyPal",
    status: "",
    content: "An AI-powered learning platform that transforms study materials into interactive flashcards. Engineered an AI pipeline to auto-generate active recall cards, with an architecture designed to support SuperMemo-2 (SM-2) spaced repetition for optimized long-term memory retention.",
    tech: ["AI/ML", "React", "TypeScript", "Tailwind CSS"],
    githubLink: "https://github.com/itzsubin/StudyPal",
    image: cover1,
  },
  {
    title: "Allerly",
    content: "A cross-platform mobile app that eliminates dining anxiety for people with severe food allergies. Combines real-time location data with AI-driven menu analysis to cross-reference personal allergy profiles against nearby restaurant menus, achieving <800ms latency for real-time safety flagging using optimized Gemini LLM prompts.",
    tech: ["Dart", "Flutter", "Supabase", "Gemini LLM", "Geolocation"],
    githubLink: "https://github.com/crobati/tab-12-allerly-CSCE3444",
    image: cover2,
  },
  { title: "Cognivisor", status: "In Development", content: "An AI-powered employment support assistant in development, with planned OpenAI API integration and conversation history to personalize guidance around users’ goals.", tech: ["OpenAI API"] },
];

export const skills = ["Python", "Typescript", "Javascript", "React", "C/C++", "Dart", "Flutter"];
export const links = { github: "https://github.com/itzsubin", linkedin: "https://www.linkedin.com/in/subin-ghimire-856523255/", twitter: "https://x.com/ItzSubin", email: "mailto:subinghimire51@gmail.com" };
