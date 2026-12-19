import Link from "next/link";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/utils";

/**
 * Wraps a project card: internal pages open in place, repos open in a new tab.
 * No aria-label: the card's own title, description and stack stay the link's accessible name.
 */
export function ProjectLink({ project, className, children }: { project: Project; className?: string; children: React.ReactNode }) {
    const base = cn("block w-full h-full rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-purple-500", className);
    if (project.href) {
        return (
            <Link href={project.href} className={base}>
                {children}
            </Link>
        );
    }
    return (
        <a href={project.link} target="_blank" rel="noopener noreferrer" className={base}>
            {children}
            <span className="sr-only"> (source on GitHub, opens in a new tab)</span>
        </a>
    );
}
