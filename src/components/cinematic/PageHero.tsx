import { getPiauiOutline } from "@/lib/piaui-route";

interface PageHeroProps {
  kicker?: string;
  title: React.ReactNode;
  lede?: React.ReactNode;
  /** Objeto do plano médio: um número real, uma data, uma forma. Fica atrás do texto. */
  object?: React.ReactNode;
  actions?: React.ReactNode;
  id?: string;
}

/**
 * Faixa de título das páginas internas. Não é um herói de marketing (a skill
 * pede que páginas de trabalho não inventem um): é curta, leva direto ao
 * conteúdo, mas mantém profundidade em três planos que andam em ritmos
 * diferentes: o contorno do Piauí ao fundo, o objeto da página no meio e as
 * faixas da bandeira na frente, cortando para o papel claro.
 */
export default function PageHero({ kicker, title, lede, object, actions, id }: PageHeroProps) {
  const { outline, width, height } = getPiauiOutline();
  return (
    <section className="mc-band" data-sc-act="flow" data-sc-spotlight aria-labelledby={id}>
      <div className="mc-band__far" data-sc-parallax="-1.2" aria-hidden="true">
        <div className="mc-band__ptr" style={{ "--d": 0.5 } as React.CSSProperties}>
          <svg viewBox={`0 0 ${width} ${height}`} className="mc-band__state">
            <path d={outline} />
          </svg>
        </div>
      </div>
      {object && (
        <div className="mc-band__mid" data-sc-parallax="-0.6" aria-hidden="true">
          <div className="mc-band__ptr" style={{ "--d": 1 } as React.CSSProperties}>
            <div className="mc-band__object">{object}</div>
          </div>
        </div>
      )}
      <div className="mc-band__wrap">
        <div className="mc-band__copy" data-sc-stagger="70">
          {kicker && <p className="mc-kicker" data-sc-in>{kicker}</p>}
          <h1 id={id} className="mc-band__title" data-sc-in>
            {title}
          </h1>
          {lede && <p className="mc-band__lede" data-sc-in>{lede}</p>}
          {actions && <div className="mc-band__actions" data-sc-in>{actions}</div>}
        </div>
      </div>
      <div className="mc-band__front" aria-hidden="true" />
    </section>
  );
}
