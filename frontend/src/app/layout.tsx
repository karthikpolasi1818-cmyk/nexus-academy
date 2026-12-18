import NexusUnifiedNavigation from "../components/NexusUnifiedNavigation";

import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'NEXUS ACADEMY',description:'Learn anything. From zero to expert.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><NexusUnifiedNavigation />{children}<a href="/studio20" className="block border-t border-slate-700 p-3 text-center text-cyan-400">Learning &amp; Research Studio 20</a><a href="/studio30" className="block border-t border-slate-700 p-3 text-center text-cyan-400">Academy 30</a><a href="/studio35" className="block border-t border-slate-700 p-3 text-center text-cyan-400">Document Intelligence 35</a><a href="/studio40" className="block border-t border-slate-700 p-3 text-center text-cyan-400">Production workspace 40</a>
        <a
          id="nexus-practical-experience"
          href="/experience/advanced"
          className="fixed bottom-6 right-6 z-[100] flex items-center gap-3 rounded-2xl border border-cyan-400/30 bg-slate-950 px-5 py-4 text-sm font-semibold text-white shadow-2xl transition hover:border-cyan-300 hover:bg-slate-900"
        >
          <span className="text-xl">&#9881;</span>
          <span>
            <span className="block text-cyan-300">
              Practical Experience
            </span>
            <span className="block text-xs text-slate-400">
              Labs, Projects &amp; Skills
            </span>
          </span>
        </a>
</body></html>}
