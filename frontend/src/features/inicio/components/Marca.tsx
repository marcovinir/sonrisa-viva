/** Logo tipográfico de la v4: «Sonrisa» en cursiva y «Viva» en redonda, en Fraunces. */
export function Marca({ tamano = "md" }: { tamano?: "sm" | "md" }) {
  return (
    <span
      className={`font-titulo leading-none whitespace-nowrap ${tamano === "sm" ? "text-[22px]" : "text-[26px] md:text-[28px]"}`}
    >
      <em className="font-semibold">Sonrisa</em> Viva
    </span>
  );
}
