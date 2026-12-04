"use client";

import dynamic from "next/dynamic";

export const LazyWorkspaceClient = dynamic(() => import("./WorkspaceClient"), {
  ssr: false,
});

export const LazyFreelancerProfileClient = dynamic(
  () => import("./FreelancerProfileClient"),
  { ssr: false }
);

export const LazyContestClient = dynamic(() => import("./ContestClient"), {
  ssr: false,
});
