export const UF_NAMES: Record<string, string> = {
  AC: "Acre",
  AL: "Alagoas",
  AP: "Amapá",
  AM: "Amazonas",
  BA: "Bahia",
  CE: "Ceará",
  DF: "Distrito Federal",
  ES: "Espírito Santo",
  GO: "Goiás",
  MA: "Maranhão",
  MT: "Mato Grosso",
  MS: "Mato Grosso do Sul",
  MG: "Minas Gerais",
  PA: "Pará",
  PB: "Paraíba",
  PR: "Paraná",
  PE: "Pernambuco",
  PI: "Piauí",
  RJ: "Rio de Janeiro",
  RN: "Rio Grande do Norte",
  RS: "Rio Grande do Sul",
  RO: "Rondônia",
  RR: "Roraima",
  SC: "Santa Catarina",
  SP: "São Paulo",
  SE: "Sergipe",
  TO: "Tocantins",
};

export function stateName(uf: string) {
  return UF_NAMES[uf] ?? uf;
}

// O estado de quem abre o site sai do ponto mais próximo desta lista: as 27 capitais mais as cidades
// do ES que têm evento, que deixam a divisa com MG, BA e RJ menos sujeita a erro. Sem geocodificação
// reversa de propósito: mandaria a posição do atleta para um terceiro.
const REFERENCE_POINTS: [string, number, number][] = [
  ["AC", -9.9747, -67.8243],
  ["AL", -9.6658, -35.7353],
  ["AP", 0.0349, -51.0694],
  ["AM", -3.119, -60.0217],
  ["BA", -12.9714, -38.5014],
  ["CE", -3.7319, -38.5267],
  ["DF", -15.7939, -47.8828],
  ["GO", -16.6869, -49.2648],
  ["MA", -2.5307, -44.3068],
  ["MT", -15.6014, -56.0979],
  ["MS", -20.4697, -54.6201],
  ["MG", -19.9167, -43.9345],
  ["PA", -1.4558, -48.4902],
  ["PB", -7.1195, -34.845],
  ["PR", -25.4284, -49.2733],
  ["PE", -8.0476, -34.877],
  ["PI", -5.0892, -42.8019],
  ["RJ", -22.9068, -43.1729],
  ["RN", -5.7945, -35.211],
  ["RS", -30.0346, -51.2177],
  ["RO", -8.7612, -63.9004],
  ["RR", 2.8235, -60.6758],
  ["SC", -27.5954, -48.548],
  ["SP", -23.5505, -46.6333],
  ["SE", -10.9472, -37.0731],
  ["TO", -10.1689, -48.3317],
  ["ES", -20.3155, -40.3128],
  ["ES", -20.3297, -40.2925],
  ["ES", -20.1286, -40.3075],
  ["ES", -20.2632, -40.4165],
  ["ES", -20.6667, -40.4975],
  ["ES", -20.3631, -40.6594],
  ["ES", -20.6353, -40.7494],
  ["ES", -21.0433, -40.8244],
  ["ES", -20.8375, -40.7289],
  ["ES", -19.1897, -40.0975],
];

// Mais longe que isso de qualquer ponto, a pessoa está fora do Brasil.
const MAX_DISTANCE_KM = 900;

function distanceKm([lat1, lon1]: [number, number], [lat2, lon2]: [number, number]) {
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

export function stateAt(origin: [number, number]) {
  let best: { uf: string; km: number } | null = null;
  for (const [uf, lat, lon] of REFERENCE_POINTS) {
    const km = distanceKm(origin, [lat, lon]);
    if (!best || km < best.km) best = { uf, km };
  }
  return best && best.km <= MAX_DISTANCE_KM ? best.uf : null;
}
