"use client";

import { useEffect, useState } from "react";
import {
  ArrowUpRightIcon,
  AwardIcon,
  DownloadIcon,
  SchoolIcon,
  UsersIcon,
} from "lucide-react";

import { API_BASE_URL } from "@/lib/api-client";
import { authorizationHeaders } from "@/lib/firebase-auth";

type StaffCertificate = {
  kind: "teacher" | "school";
  code: string;
  title: string;
  contest: string;
  students?: number;
  rosterCode?: string;
};

type Row = {
  key: string;
  href: string;
  icon: typeof AwardIcon;
  title: string;
  detail: string;
  action: "Ver" | "Descargar";
};

export function MyCertificates() {
  const [certificates, setCertificates] = useState<StaffCertificate[]>([]);
  const [siteUrl, setSiteUrl] = useState("https://bebras.org.bo");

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
          siteUrl?: string;
        };
        if (!active) return;
        setCertificates(data.certificates ?? []);
        if (data.siteUrl) setSiteUrl(data.siteUrl.replace(/\/+$/, ""));
      } catch {
        return;
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  if (certificates.length === 0) return null;

  const rows: Row[] = certificates.flatMap((certificate) => {
    const link = `${siteUrl}/certificado?codigo=${certificate.code}`;
    if (certificate.kind === "school") {
      return [
        {
          key: certificate.code,
          href: link,
          icon: SchoolIcon,
          title: "Certificado del colegio",
          detail: `${certificate.title} · ${certificate.contest}`,
          action: "Ver",
        },
      ];
    }
    const students = certificate.students ?? 0;
    return [
      {
        key: certificate.code,
        href: link,
        icon: AwardIcon,
        title: "Tu certificado de maestro",
        detail: certificate.contest,
        action: "Ver",
      },
      ...(students > 0 && certificate.rosterCode
        ? [
            {
              key: `${certificate.code}-estudiantes`,
              href: `${siteUrl}/certificado?codigo=${certificate.rosterCode}&descargar=estudiantes`,
              icon: UsersIcon,
              title: "Certificados de tus estudiantes",
              detail: `${students === 1 ? "1 certificado" : `${students} certificados`} en PDF, dentro de un ZIP`,
              action: "Descargar" as const,
            },
          ]
        : []),
    ];
  });

  return (
    <section className="flex flex-col gap-3 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-bottom-2 motion-safe:duration-300">
      <h2 className="text-lg font-semibold tracking-tight">Mis certificados</h2>
      <ul className="flex flex-col divide-y divide-border/60 border-y border-border/60">
        {rows.map((row) => {
          const ActionIcon =
            row.action === "Descargar" ? DownloadIcon : ArrowUpRightIcon;
          return (
            <li key={row.key}>
              <a
                href={row.href}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-4 py-3 transition-colors duration-200 hover:text-primary"
              >
                <row.icon className="size-5 shrink-0 text-primary" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium">{row.title}</span>
                  <span className="truncate text-sm text-muted-foreground">
                    {row.detail}
                  </span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium">
                  {row.action}
                  <ActionIcon className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
                </span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
