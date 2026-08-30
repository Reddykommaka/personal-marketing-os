"use client";
import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Bell, CalendarDays, CheckCircle2, Menu, Search, Sparkles, Target } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sidebar } from "@/components/layout/sidebar";
import { ThemeToggle } from "@/components/theme-toggle";

const revenue=[{m:"Mar",v:31000},{m:"Apr",v:42000},{m:"May",v:39000},{m:"Jun",v:54000},{m:"Jul",v:47000},{m:"Aug",v:68000}];
const pipeline=[{s:"New",v:32},{s:"Contacted",v:20},{s:"Discovery",v:10},{s:"Proposal",v:6},{s:"Won",v:9}];
const tasks=["Follow up with Acme Corp","Proposal for BrightTech","Discovery call with GreenLeaf","Send email to 5 new leads"];
const activity=["New lead added: TechNova Solutions","Proposal created for BrightTech","Follow-up completed: Acme Corp","New opportunity: GreenLeaf Studio"];
export function Dashboard({ stats }: { stats: { total: number; newLeads: number; hotLeads: number; qualifiedLeads: number; followUpsDue: number } }){ const metrics = [
  ["Total Leads", String(stats.total), "Live", "up"],
  ["New Leads", String(stats.newLeads), "Live", "up"],
  ["Hot Leads", String(stats.hotLeads), "Live", "up"],
  ["Qualified Leads", String(stats.qualifiedLeads), "Live", "up"],
  ["Follow-ups Due", String(stats.followUpsDue), "Live", "down"],
  ["Active Opportunities", "15", "—", "up"],
  ["Proposals", "6", "—", "up"],
  ["Won Deals", "9", "—", "up"],
  ["Lost Deals", "3", "—", "down"],
  ["Active Clients", "11", "—", "up"],
  ["Projects", "14", "—", "up"],
  ["Revenue", "₹2,45,000", "—", "up"],
  ["Conversion Rate", "18.7%", "—", "up"],
  ["Pipeline Value", "₹6,80,000", "—", "up"],
  ["Avg. Deal Value", "₹27,222", "—", "up"],
] as const;

 const [period,setPeriod]=useState("This Month"); const [tasksDone,setTasksDone]=useState<number[]>([]); const remaining=useMemo(()=>tasks.length-tasksDone.length,[tasksDone]); return <div className="flex min-h-screen"><Sidebar/><main className="min-w-0 flex-1"><header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-[var(--line)] bg-[var(--background)]/90 px-4 backdrop-blur md:px-7">
  <div className="flex items-center gap-3">
    <button className="grid size-9 place-items-center rounded-lg border border-[var(--line)] lg:hidden">
      <Menu size={18}/>
    </button>

    <div className="flex items-center gap-2">
      <img
        src="/pmo-logo.svg"
        alt="Personal Marketing OS"
        className="size-8 rounded-lg"
      />
      <div>
        <h1 className="text-base font-semibold md:text-lg">Dashboard</h1>
        <p className="hidden text-xs text-[var(--muted)] sm:block">
          Your marketing and sales command center
        </p>
      </div>
    </div>
  </div>

  <div className="flex items-center gap-2">
    <button className="hidden size-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--muted)] sm:grid">
      <Search size={16}/>
    </button>
    <ThemeToggle/>
    <button className="grid size-9 place-items-center rounded-lg border border-[var(--line)] text-[var(--muted)]">
      <Bell size={16}/>
    </button>
    <div className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-500 text-xs font-bold text-white">
      R
    </div>
  </div>
</header><div className="space-y-6 p-4 md:p-7"><div className="flex flex-wrap items-end justify-between gap-3"><div><div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-400"><Sparkles size={14}/>FOCUS</div><h2 className="text-2xl font-semibold tracking-tight md:text-3xl">What should I do today?</h2><p className="mt-1 max-w-xl text-sm text-[var(--muted)]">Prioritize the actions most likely to move prospects toward a conversation and a deal.</p></div><select value={period} onChange={e=>setPeriod(e.target.value)} className="rounded-lg border border-[var(--line)] bg-[var(--panel)] px-3 py-2 text-sm outline-none"><option>This Month</option><option>Last Month</option><option>This Quarter</option></select></div><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">{metrics.map(([label,value,delta,direction])=><Card key={label} className="p-4"><div className="text-xs text-[var(--muted)]">{label}</div><div className="mt-2 text-xl font-semibold tracking-tight">{value}</div><div className={`mt-1 flex items-center gap-1 text-[11px] ${direction==="down"?"text-rose-400":"text-emerald-400"}`}>{direction==="down"?<ArrowDownRight size={13}/>:<ArrowUpRight size={13}/>} {delta} vs last month</div></Card>)}</div><div className="grid gap-4 xl:grid-cols-[1.05fr_1fr_0.8fr]"><Card><CardHeader><CardTitle>Pipeline Overview</CardTitle></CardHeader><CardContent><div className="h-64"><ResponsiveContainer width="100%" height="100%"><BarChart data={pipeline} layout="vertical" margin={{left:15,right:10}}><CartesianGrid horizontal={false} stroke="var(--line)"/><XAxis type="number" hide/><YAxis dataKey="s" type="category" width={70} tick={{fill:"#8992a3",fontSize:11}} axisLine={false} tickLine={false}/><Tooltip cursor={{fill:"rgba(139,92,246,.06)"}} contentStyle={{background:"#0d1118",border:"1px solid #202633",borderRadius:8,color:"#fff"}}/><Bar dataKey="v" fill="#8b5cf6" radius={[0,5,5,0]} barSize={24}/></BarChart></ResponsiveContainer></div><div className="flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs"><span className="text-[var(--muted)]">Total pipeline value</span><span className="font-semibold">₹6,80,000</span></div></CardContent></Card><Card><CardHeader><CardTitle>Revenue Overview</CardTitle></CardHeader><CardContent><div className="h-64"><ResponsiveContainer width="100%" height="100%"><LineChart data={revenue} margin={{left:0,right:8,top:10}}><CartesianGrid stroke="var(--line)" vertical={false}/><XAxis dataKey="m" tick={{fill:"#8992a3",fontSize:11}} axisLine={false} tickLine={false}/><YAxis tick={{fill:"#8992a3",fontSize:10}} axisLine={false} tickLine={false} tickFormatter={v=>`₹${v/1000}k`}/><Tooltip formatter={(v)=>[`₹${Number(v).toLocaleString("en-IN")}`,"Revenue"]} contentStyle={{background:"#0d1118",border:"1px solid #202633",borderRadius:8,color:"#fff"}}/><Line type="monotone" dataKey="v" stroke="#a855f7" strokeWidth={3} dot={{r:3,fill:"#a855f7"}} activeDot={{r:5}}/></LineChart></ResponsiveContainer></div><div className="flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs"><span className="text-[var(--muted)]">This month</span><span className="font-semibold">₹68,000</span></div></CardContent></Card><Card><CardHeader><CardTitle>Today's Tasks</CardTitle></CardHeader><CardContent><div className="space-y-3">{tasks.map((task,i)=><button key={task} onClick={()=>setTasksDone(x=>x.includes(i)?x.filter(v=>v!==i):[...x,i])} className="flex w-full items-start gap-3 text-left"><span className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded border ${tasksDone.includes(i)?"border-emerald-500 bg-emerald-500 text-white":"border-[var(--line)]"}`}>{tasksDone.includes(i)&&<CheckCircle2 size={13}/>}</span><span className={`text-sm ${tasksDone.includes(i)?"text-[var(--muted)] line-through":""}`}>{task}</span><span className="ml-auto text-[10px] text-[var(--muted)]">{i===0?"10:00":i===1?"13:00":i===2?"15:30":"17:00"}</span></button>)}</div><div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs"><span className="text-[var(--muted)]">{remaining} remaining</span><span className="flex items-center gap-1 text-violet-400"><CalendarDays size={13}/> Today</span></div></CardContent></Card></div><Card><CardHeader><div className="flex items-center justify-between"><CardTitle>Recent Activity</CardTitle><span className="flex items-center gap-1 text-xs text-[var(--muted)]"><Target size={13}/> Live workspace</span></div></CardHeader><CardContent><div className="grid gap-3 md:grid-cols-2">{activity.map((a,i)=><div key={a} className="flex items-center justify-between rounded-lg border border-[var(--line)] px-3 py-3"><span className="text-sm">{a}</span><span className="text-[11px] text-[var(--muted)]">{i+1}h ago</span></div>)}</div></CardContent></Card></div></main></div>; }
