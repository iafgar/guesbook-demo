type Props = {
  admin?: boolean;
};

export default function RetroHeader({ admin = false }: Props) {
  return (
    <header className="site-header">
      {admin && (
        <p className="webmaster-flag" role="status">
          ⚠ MODO WEBMASTER ⚠
        </p>
      )}

      <p className="construction" aria-hidden="true">
        🚧 EN CONSTRUCCIÓN 🚧
      </p>

      <h1 className="site-title">✩ El Libro de Visitas ✩</h1>
      <p className="tagline">
        ~ un rincón de la autopista de la información ~
      </p>

      <div className="marquee" aria-hidden="true">
        <div className="marquee-track">
          <span>
            ★ ¡Bienvenid@ a mi página! ★ Firme mi libro de visitas y deje su
            huella ★ No olvide visitar el webring ★ Mejor visto en Netscape
            Navigator 4.0 ★
          </span>
          <span aria-hidden="true">
            ★ ¡Bienvenid@ a mi página! ★ Firme mi libro de visitas y deje su
            huella ★ No olvide visitar el webring ★ Mejor visto en Netscape
            Navigator 4.0 ★
          </span>
        </div>
      </div>
    </header>
  );
}
