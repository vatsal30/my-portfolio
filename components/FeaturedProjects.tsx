import { featuredProjects } from "@/content/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectLink } from "@/components/ProjectLink";

// Server component wrapper so the client home page can include ProjectCard
export default function FeaturedProjects() {
    return (
        <div className="grid md:grid-cols-2 gap-6">
            {featuredProjects.slice(0, 2).map((project, i) => (
                <ProjectLink key={i} project={project}>
                    <ProjectCard project={project} />
                </ProjectLink>
            ))}
        </div>
    );
}
