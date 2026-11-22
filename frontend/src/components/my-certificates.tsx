"use client";

import { useEffect, useState } from "react";
import { ArrowUpRightIcon, AwardIcon, SchoolIcon } from "lucide-react";

import { API_BASE_URL } from "@/lib/api-client";
import { authorizationHeaders } from "@/lib/firebase-auth";

type StaffCertificate = {
  kind: "teacher" | "school";
  code: string;
  title: string;
  contest: string;
};

const CERTIFICATE_PAGE = "https://bebras.org.bo/certificado";

export function MyCertificates() {
  const [certificates, setCertificates] = useState<StaffCertificate[]>([]);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/auth/me/certificates`,
          {
            headers: await authorizationHeaders(),
          },
        );
        if (!response.ok) return;
        const data = (await response.json()) as {
          certificates?: StaffCertificate[];
        };
        if (active) setCertificates(data.certificates ?? []);
      } catch {
        return;
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (certificates.length === 0) return null;

  return (
    <section className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
      <h2 className="text-lg font-semibold tracking-tight">Mis certificados</h2>
      <ul className="flex flex-col divide-y divide-border/60 border-y border-border/60">
        {certificates.map((certificate) => {
          const Icon = certificate.kind === "teacher" ? AwardIcon : SchoolIcon;
          return (
            <li key={certificate.code}>
              <a
                href={`${CERTIFICATE_PAGE}?codigo=${certificate.code}`}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-4 py-3 transition-colors duration-200 hover:text-primary"
              >
                <Icon className="size-5 shrink-0 text-primary" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">
                    {certificate.kind === "teacher"
                      ? "Tu certificado de maestro"
                      : "Certificado del colegio"}
                  </span>
                  <span className="truncate text-sm text-muted-foreground">
                    {certificate.kind === "teacher"
                      ? certificate.contest
                      : `${certificate.title} · ${certificate.contest}`}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium">
                  Ver
                  <ArrowUpRightIcon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
