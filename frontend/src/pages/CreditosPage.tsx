import creditos from '@/mock/creditos-fotos.json'

/** As fotos são do Wikimedia Commons; as licenças Creative Commons exigem citar autor e licença. */
export default function CreditosPage() {
  return (
    <div className="container-app max-w-4xl py-10">
      <h1 className="text-4xl font-semibold text-primary-950">Créditos das fotos</h1>
      <p className="mt-2 text-primary-900/60">
        Todas as fotos de plantas são reais, publicadas no Wikimedia Commons sob licenças livres. Obrigado aos autores!
      </p>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {creditos.map((c) => (
          <li key={c.chave} className="card flex items-center gap-3 p-3">
            <img src={c.url} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
            <div className="min-w-0 text-sm">
              <a href={c.pagina} target="_blank" rel="noopener noreferrer" className="block truncate font-medium text-primary-800 hover:underline">
                {decodeURIComponent(c.pagina.split('File:')[1] ?? c.chave).replace(/_/g, ' ')}
              </a>
              <p className="truncate text-primary-900/60">{c.autor || 'Autor desconhecido'} · {c.licenca}</p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
