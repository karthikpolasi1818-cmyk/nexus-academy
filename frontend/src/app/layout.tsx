import NexusUnifiedNavigation from "../components/NexusUnifiedNavigation";

import type {Metadata} from 'next';
import './globals.css';
export const metadata:Metadata={title:'NEXUS ACADEMY',description:'Learn anything. From zero to expert.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><NexusUnifiedNavigation />{children}<a href="/studio20" className="block border-t border-slate-700 p-3 text-center text-cyan-400">Learning &amp; Research Studio 20</a><a href="/studio30" className="block border-t border-slate-700 p-3 text-center text-cyan-400">Academy 30</a><a href="/studio35" className="block border-t border-slate-700 p-3 text-center text-cyan-400">Document Intelligence 35</a><a href="/studio40" className="block border-t border-slate-700 p-3 text-center text-cyan-400">Production workspace 40</a></body></html>}
