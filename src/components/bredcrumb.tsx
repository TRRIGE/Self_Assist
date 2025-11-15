"use client";

import { Slash } from "lucide-react";
import { JSX } from "react";

export function BreadCrumbCom({
  breadcrumbs,
  title,
  backButton,
  contineButton,
}: {
  breadcrumbs: { href: string; text: string }[];
  title: string;
  backButton?: JSX.Element;
  contineButton?: JSX.Element;
}) {
  return (
    <div className="w-full ms-3">
      <div className="flex justify-between mb-1">
        <h1 className="font-bold text-2xl">{title}</h1>
        <div className="pe-5">{backButton}</div>
      </div>

      <div className="mb-2">
        <div className="breadcrumb-list flex items-center space-x-1 text-sm text-gray-500">
          {breadcrumbs &&
            breadcrumbs.map((crumb, index) => (
              <li key={index} className="breadcrumb-item flex items-center">
                <a href={crumb.href} className="breadcrumb-link">
                  {crumb.text}
                </a>
                {index < breadcrumbs.length - 1 && (
                  <span className="mx-1">
                    <Slash
                      className="text-sm"
                      style={{
                        stroke: "#6B7280",
                        width: "16px",
                        height: "16px",
                      }}
                    />
                  </span>
                )}
              </li>
            ))}
        </div>
      </div>

      <div className="flex space-x-4 items-center justify-end">
        {contineButton}
      </div>
    </div>
  );
}
