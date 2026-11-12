export function practiceOrigin(value: string | null) {
  return value?.replace(/\/$/, "") === "/entrar" ? "/entrar" : "/practica";
}

export function practiceYear(value: string | null) {
  return value && /^\d{4}$/.test(value) ? Number(value) : null;
}

export function practiceYearFromUrl(url: URL) {
  return practiceYear(
    url.pathname.match(/^\/practica\/(\d{4})\/?$/)?.[1] ??
      url.searchParams.get("year"),
  );
}

export function practiceHomeHref(year: number | null, origin = "/practica") {
  const home = practiceOrigin(origin);
  if (year === null) return home;
  return home === "/entrar" ? `${home}?year=${year}` : `${home}/${year}`;
}

export function practiceCategoryHref(
  category: string,
  origin: string,
  year: number | null = null,
) {
  const params = new URLSearchParams({
    nombre: category,
    from: practiceOrigin(origin),
  });
  if (year !== null) params.set("year", String(year));
  return `/practica/categoria?${params.toString()}`;
}

export function practiceTaskHref(
  taskId: string,
  category: string,
  origin: string,
  year: number | null = null,
) {
  const params = new URLSearchParams({
    id: taskId,
    nombre: category,
    from: practiceOrigin(origin),
  });
  if (year !== null) params.set("year", String(year));
  return `/practica/tarea?${params.toString()}`;
}
