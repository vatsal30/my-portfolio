import Link from "next/link";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/utils";

/** Wraps a project card: internal pages open in place, repos open in a new tab. */
export function ProjectLink({ project, className, children }: { project: Project; className?: string; children: React.ReactNode }) {
    const base = cn("block w-full h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-purple-500", className);
    if (project.href) {
        return (
            <Link href={project.href} className={base} aria-label={`${project.title}: open on this site`}>
                {children}
            </Link>
        );
    }
    return (
        <a href={project.link} target="_blank" rel="noopener noreferrer" className={base} aria-label={`${project.title}: view source on GitHub (opens in a new tab)`}>
            {children}
        </a>
    );
}
