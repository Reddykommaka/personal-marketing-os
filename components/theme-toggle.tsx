"use client";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "@teispace/next-themes";
export function ThemeToggle(){ const {theme,setTheme}=useTheme(); return <button aria-label="Toggle theme" onClick={()=>setTheme(theme==="dark"?"light":"dark")} className="grid size-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--muted)] hover:text-[var(--foreground)]">{theme==="dark"?<Sun size={16}/>:<Moon size={16}/>}</button>; }
