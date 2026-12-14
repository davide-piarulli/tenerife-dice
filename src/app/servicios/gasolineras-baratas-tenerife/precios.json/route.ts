import { getGasolineras } from "@/lib/gasolineras";

export const dynamic = "force-static";

// Tenerife fuel prices as used by the pages. Also the fallback for the next build if the Ministry is down.
export async function GET() {
  const datos = await getGasolineras();
  return Response.json(datos ?? { fecha: "", gasolineras: [] });
}
