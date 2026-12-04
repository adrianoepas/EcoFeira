import { Link } from 'react-router-dom'

export function IconeFolha({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
      <path d="M17 4C9.5 4 4.5 8.2 4.5 15c0 1 .1 1.9.4 2.7C6.6 13.3 10 10.3 14.5 9 10.6 11.6 7.8 15 7 19.6c.9.3 1.9.4 2.9.4C16.4 20 19.5 15 19.5 8.2c0-1.6-.3-2.9-.8-4.2H17z" />
    </svg>
  )
}

export default function Logo({ claro = false }: { claro?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2" aria-label="EcoFeira — página inicial">
      <span className={`grid h-9 w-9 place-items-center rounded-xl transition group-hover:rotate-[-8deg] ${
        claro ? 'bg-primary-200 text-primary-900' : 'bg-primary-700 text-primary-100'}`}>
        <IconeFolha />
      </span>
      <span className={`font-display text-xl font-semibold ${claro ? 'text-white' : 'text-primary-900'}`}>
        Eco<span className={claro ? 'text-primary-200' : 'text-primary-500'}>Feira</span>
      </span>
    </Link>
  )
}
