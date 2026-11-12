"use client";

import { useEffect, useState } from "react";
import { ArrowRightIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Empty,
  EmptyHeader,
  EmptyTitle,
  EmptyDescription,
} from "@/components/ui/empty";
import {
  cachedPracticeCategories,
  listPracticeCategories,
  type PracticeCategory,
} from "@/lib/practice-api";
import { ApiError } from "@/lib/api-client";
import { CategoryLogo, categoryColor } from "@/components/category-logo";
import { cn } from "@/lib/utils";
import { surface, surfaceLink } from "@/lib/surface";
import {
  practiceCategoryHref,
  practiceOrigin,
  practiceHomeHref,
  practiceYear,
  practiceYearFromUrl,
} from "@/lib/practice-navigation";

export function PracticeCategories() {
  const [year] = useState(() =>
    typeof window === "undefined"
      ? null
      : practiceYearFromUrl(new URL(window.location.href)),
  );
  const [instant] = useState(() => cachedPracticeCategories() !== null);
  const [categories, setCategories] = useState<PracticeCategory[] | null>(
    cachedPracticeCategories,
  );
  const [failed, setFailed] = useState(false);
  // Durante la inscripción la práctica queda cerrada: es un estado previsto, no
  // un error, y reintentar no cambiaría nada.
  const [closed, setClosed] = useState(false);
  const [requestVersion, setRequestVersion] = useState(0);
  const [origin] = useState(() =>
    typeof window === "undefined"
      ? "/practica"
      : practiceOrigin(window.location.pathname),
  );

  useEffect(() => {
    let active = true;
    listPracticeCategories()
      .then((data) => {
        if (active) {
          setCategories(data);
          setFailed(false);
        }
      })
      .catch((error: unknown) => {
        if (!active) return;
        const restricted =
          error instanceof ApiError &&
          (error.status === 401 || error.status === 403);
        setClosed(restricted);
        setFailed(!restricted);
      });
    return () => {
      active = false;
    };
  }, [requestVersion]);

  if (closed) {
    return (
      <p
        className={cn(
          surface,
          "px-4 py-6 text-center text-sm text-muted-foreground",
        )}
      >
        Los desafíos de práctica no están disponibles por ahora. Mientras tanto
        está abierta la inscripción de maestros.
      </p>
    );
  }

  if (failed) {
    return (
      <div
        className={cn(
          surface,
          "flex flex-col items-center gap-3 px-4 py-6 text-center",
        )}
      >
        <p className="text-sm text-muted-foreground">
          No pudimos cargar los desafíos de práctica.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            setCategories(null);
            setFailed(false);
            setClosed(false);
            setRequestVersion((version) => version + 1);
          }}
        >
          Reintentar
        </Button>
      </div>
    );
  }

  if (categories === null) {
    return (
      <div aria-busy className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <span className="sr-only">Cargando categorías...</span>
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className={cn(surface, "h-24 animate-pulse")} />
        ))}
      </div>
    );
  }

  const years = [
    ...new Set([
      new Date().getFullYear(),
      ...(year === null ? [] : [year]),
      ...categories.flatMap((category) =>
        Object.keys(category.yearCounts).map(Number),
      ),
    ]),
  ].sort((a, b) => b - a);
  const visibleCategories =
    year === null
      ? categories
      : categories
          .map((category) => ({
            ...category,
            count: category.yearCounts[year] ?? 0,
          }))
          .filter((category) => category.count > 0);

  return (
    <div className="flex flex-col gap-6">
      <FieldGroup className="sm:w-48">
        <Field>
          <FieldLabel htmlFor="practice-year">Año</FieldLabel>
          <Select
            value={String(year ?? "all")}
            onValueChange={(value) =>
              window.location.assign(
                practiceHomeHref(practiceYear(value), origin),
              )
            }
          >
            <SelectTrigger id="practice-year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="all">Todos los años</SelectItem>
                {years.map((value) => (
                  <SelectItem key={value} value={String(value)}>
                    {value}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </Field>
      </FieldGroup>
      {visibleCategories.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyTitle>
              {year === null
                ? "Aún no hay tareas disponibles"
                : `Aún no hay tareas de ${year}`}
            </EmptyTitle>
            <EmptyDescription>
              {year === null
                ? "Vuelve pronto para practicar."
                : "Elige otro año para ver las tareas disponibles."}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map((category, index) => (
            <a
              key={category.name}
              href={practiceCategoryHref(category.name, origin, year)}
              style={{
                borderBottom: `4px solid ${categoryColor(category.name)}`,
                ...(instant ? {} : { animationDelay: `${index * 60}ms` }),
              }}
              className={cn(
                surfaceLink,
                "group flex items-center gap-5 p-4 pr-5",
                !instant &&
                  "motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300 motion-safe:fill-mode-both",
              )}
            >
              <CategoryLogo
                name={category.name}
                className="h-20 w-24 transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none"
              />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="text-lg font-semibold">{category.name}</span>
                <span className="text-sm text-muted-foreground">
                  {category.age} · {category.count}{" "}
                  {category.count === 1 ? "desafío" : "desafíos"}
                </span>
              </span>
              <ArrowRightIcon className="size-5 shrink-0 text-muted-foreground transition-[color,transform] duration-200 group-hover:translate-x-1 group-hover:text-primary motion-reduce:transition-none" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}
