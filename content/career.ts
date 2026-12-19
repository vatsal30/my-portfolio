export type CareerItem = {
    id: string;
    company: string;
    role: string;
    date: string;
    location: string;
    description: string[];
    tech: { name: string; slug: string }[];
    link?: string;
    logo?: string;
};

export const careerData: CareerItem[] = [
    {
        id: "hcltech",
        company: "HCLTech",
        role: "Senior Developer",
        date: "April 2025 - Present",
        location: "Pune, India",
        description: [
            "Orchestrating the migration of an Australian logistics company's legacy platform to React and Python FastAPI.",
            "Engineered a real-time geospatial tracking engine using WebSockets for 250+ concurrent drivers with sub-second latency.",
            "Designed and implemented core features including Job Creation workflows and comprehensive Driver Audit reports."
        ],
        tech: [
            { name: "React", slug: "react" },
            { name: "Python", slug: "python" },
            { name: "FastAPI", slug: "fastapi" }
        ],
        link: "https://www.hcltech.com/",
        logo: "/logos/hcltech.webp"
    },
    {
        id: "crest-data",
        company: "Crest Data",
        role: "Senior Software Engineer",
        date: "May 2021 - April 2025",
        location: "Ahmedabad, India",
        description: [
            "Architected an ML-Assisted Thresholding engine to provide automated KPI recommendations.",
            "Reduced nightly data recalculation search time by 90% through advanced query optimization.",
            "Developed the Service Insights module using React and Python, reducing false-positive alerts for 700+ enterprise customers.",
            "Led the development of the Configuration Assistant, recognized at Splunk.conf24 for its innovative use of ML-driven multi-KPI thresholding."
        ],
        tech: [
            { name: "Python", slug: "python" },
            { name: "React", slug: "react" },
            { name: "JavaScript", slug: "javascript" },
            { name: "GitLab", slug: "gitlab" },
            { name: "Splunk Cloud", slug: "splunkcloud" },
            { name: "Django", slug: "django" },
            { name: "Splunk", slug: "splunk" }
        ],
        link: "https://www.crestdata.ai/",
        logo: "/logos/crest-data.webp"
    },
    {
        id: "cspit",
        company: "Chandubhai S. Patel Inst. of Technology",
        role: "B.Tech in Computer Engineering",
        date: "Graduated May 2021",
        location: "Gujarat, India",
        description: [
            "Graduated with a CGPA of 9.49.",
            "Gained strong foundational knowledge in algorithms, data structures, and software engineering."
        ],
        tech: [
            { name: "C++", slug: "cplusplus" },
            { name: "Java", slug: "openjdk" },
            { name: "SQL", slug: "mysql" }
        ],
        link: "https://www.charusat.ac.in/",
        logo: "/logos/charusat.webp"
    }
];

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** Start of the earliest job above ("May 2021 - April 2025" → May 2021). Education is not counted. */
export function careerStart(items: CareerItem[] = careerData): { year: number; month: number } {
    const starts = items
        .filter((item) => item.id !== "cspit")
        .map((item) => item.date.match(/^([A-Za-z]+)\s+(\d{4})/))
        .filter((m): m is RegExpMatchArray => m !== null)
        .map((m) => ({ year: Number(m[2]), month: MONTHS.indexOf(m[1].toLowerCase()) + 1 }))
        .filter((d) => d.month > 0);
    if (starts.length === 0) throw new Error("careerStart: no job dates found in careerData");
    return starts.sort((a, b) => a.year - b.year || a.month - b.month)[0];
}

/** Whole years of full-time experience, counted from careerStart(). Used for every "N years" on the site. */
export function yearsOfExperience(now: Date = new Date(), items: CareerItem[] = careerData): number {
    const start = careerStart(items);
    const months = (now.getFullYear() - start.year) * 12 + (now.getMonth() + 1 - start.month);
    return Math.max(0, Math.floor(months / 12));
}
