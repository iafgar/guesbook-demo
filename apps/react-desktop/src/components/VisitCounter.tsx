type Props = {
  total: number;
};

export default function VisitCounter({ total }: Props) {
  const count = total + 1337;
  const digits = String(count).padStart(6, "0").split("");

  return (
    <div className="visit-counter">
      <span className="counter-label">Visitante número</span>
      <div className="counter-digits" aria-label={`${count} visitas`}>
        {digits.map((digit, index) => (
          <span className="digit" key={index}>
            {digit}
          </span>
        ))}
      </div>
      <span className="counter-label">¡gracias por pasar!</span>
    </div>
  );
}
