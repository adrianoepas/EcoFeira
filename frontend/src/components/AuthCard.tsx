import type { ReactNode } from 'react'
import { IconeFolha } from './Logo'

/** Moldura das telas de login e cadastro. */
export default function AuthCard({ titulo, subtitulo, children, rodape }: {
  titulo: string; subtitulo: string; children: ReactNode; rodape: ReactNode
}) {
  return (
    <div className="container-app flex min-h-[75vh] items-center justify-center py-12">
      <div className="w-full max-w-md animate-surgir">
        <div className="mb-8 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary-700 text-primary-100 shadow-suave">
            <IconeFolha className="h-7 w-7" />
          </span>
          <h1 className="mt-5 text-3xl font-semibold text-primary-950">{titulo}</h1>
          <p className="mt-1.5 text-primary-900/60">{subtitulo}</p>
        </div>
        <div className="card p-6 sm:p-8">{children}</div>
        <p className="mt-6 text-center text-sm text-primary-900/60">{rodape}</p>
      </div>
    </div>
  )
}
