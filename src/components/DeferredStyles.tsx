"use client";

import { useEffect } from "react";

export default function DeferredStyles() {
  useEffect(() => {
    if (document.querySelector('link[data-deferred-css="1"]')) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "/styles/deferred.css";
    link.setAttribute("data-deferred-css", "1");
    document.head.appendChild(link);
  }, []);

  return null;
}
