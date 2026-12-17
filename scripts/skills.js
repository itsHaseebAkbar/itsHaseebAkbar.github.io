(function initSkillsGeometry() {
    const TOPICS = [
        { id: "critical", name: "Critical & Strategic Thinking", description: "Question assumptions, connect ideas, and work through problems." },
        { id: "research", name: "Research & Intelligence", description: "Find information, verify it against multiple sources, and make sense of the results." },
        { id: "academic", name: "Academic Writing & Documentation", description: "Write, edit, and document research clearly." },
        { id: "productivity", name: "Digital Productivity & Data Management", description: "Organize data and make digital work easier to manage." },
        { id: "management", name: "Project Management & Economics", description: "Explore economic data and compare sources." },
        { id: "creative", name: "Creative Development & Storytelling", description: "Turn early ideas into stories, scripts, and practical creative plans." },
        { id: "ai", name: "AI & Intelligent Workflows", description: "Use AI to explore options and build, with human judgment guiding the work." },
    ];

    const SKILLS = [
        // 1. AI & Intelligent Workflows
        {
            id: "prompt-design",
            name: "Prompt & Instruction Design",
            home: "ai",
            categories: ["ai"],
            desc: "Designing clear, structured prompts and instructions to guide AI systems toward accurate, relevant, and useful outputs."
        },
        {
            id: "ai-dev",
            name: "AI-Assisted Development",
            home: "ai",
            categories: ["ai"],
            desc: "Using AI tools to plan, build, improve, and troubleshoot digital projects and applications."
        },
        {
            id: "ai-problem",
            name: "AI-Guided Problem Solving",
            home: "ai",
            categories: ["ai"],
            desc: "Using AI to explore problems, evaluate possible solutions, and develop practical approaches."
        },
        {
            id: "human-ai",
            name: "Human-AI Collaboration",
            home: "ai",
            categories: ["ai"],
            desc: "Combining human judgment, creativity, and decision-making with AI capabilities to complete complex tasks."
        },

        // 2. Research & Intelligence
        {
            id: "web-research",
            name: "Web & Advanced Search Research",
            home: "research",
            categories: ["research"],
            desc: "Finding relevant information through targeted searches, research techniques, and online resources."
        },
        {
            id: "data-collection",
            name: "Data Collection",
            home: "research",
            categories: ["research"],
            desc: "Gathering structured information from websites, public sources, documents, and digital platforms."
        },
        {
            id: "source-verify",
            name: "Source Comparison & Verification",
            home: "research",
            categories: ["research"],
            desc: "Comparing multiple sources to assess information accuracy, consistency, and reliability."
        },
        {
            id: "research-org",
            name: "Research Data Organization",
            home: "research",
            categories: ["research"],
            desc: "Structuring research findings into organized, accessible, and usable datasets."
        },
        {
            id: "research-analysis",
            name: "Research-Based Analysis",
            home: "research",
            categories: ["research", "management", "critical"],
            desc: "Examining collected information to identify patterns, relationships, insights, and meaningful conclusions."
        },

        // 3. Academic Writing & Documentation
        {
            id: "academic-writing",
            name: "Academic Writing & Editing",
            home: "academic",
            categories: ["academic"],
            desc: "Developing and refining academic content for clarity, coherence, structure, and formal writing standards."
        },
        {
            id: "paraphrasing",
            name: "Plagiarism Reduction & Paraphrasing",
            home: "academic",
            categories: ["academic"],
            desc: "Rewriting and refining source-based content while preserving meaning, improving originality, and maintaining appropriate attribution."
        },
        {
            id: "research-docs",
            name: "Research Documentation",
            home: "academic",
            categories: ["academic"],
            desc: "Preparing structured research documents with appropriate formatting, references, citations, and supporting material."
        },

        // 4. Digital Productivity & Data Management
        {
            id: "google-workspace",
            name: "Google Workspace",
            home: "productivity",
            categories: ["productivity"],
            desc: "Using Google Docs, Sheets, Slides, Drive, and related tools to create, manage, and collaborate on digital work."
        },
        {
            id: "data-organization",
            name: "Data Organization",
            home: "productivity",
            categories: ["productivity", "research"],
            desc: "Arranging information systematically so it is easier to access, understand, maintain, and use."
        },

        // 5. Creative Development & Storytelling
        {
            id: "scriptwriting",
            name: "Scriptwriting",
            home: "creative",
            categories: ["creative"],
            desc: "Developing structured scripts for videos and other content, combining research, dialogue, pacing, and presentation."
        },
        {
            id: "storytelling",
            name: "Storytelling",
            home: "creative",
            categories: ["creative"],
            desc: "Communicating ideas through compelling narratives that create interest, emotion, and understanding."
        },
        {
            id: "narrative-dev",
            name: "Narrative Development",
            home: "creative",
            categories: ["creative"],
            desc: "Building a coherent flow of ideas, events, and information that gives content direction and impact."
        },
        {
            id: "creative-concept",
            name: "Creative Concept Development",
            home: "creative",
            categories: ["creative", "critical"],
            desc: "Turning original ideas into clear concepts, creative directions, and practical content or project plans."
        },

        // 6. Critical & Strategic Thinking
        {
            id: "critical-thinking",
            name: "Critical Thinking",
            home: "critical",
            categories: ["critical"],
            desc: "Evaluating information, arguments, and situations logically instead of accepting assumptions at face value."
        },
        {
            id: "strategic-thinking",
            name: "Strategic Thinking",
            home: "critical",
            categories: ["critical"],
            desc: "Understanding broader objectives, anticipating challenges, and choosing approaches that support long-term goals."
        },
        {
            id: "creative-thinking",
            name: "Creative Thinking",
            home: "critical",
            categories: ["critical"],
            desc: "Generating original ideas and exploring unconventional approaches to challenges and opportunities."
        },
        {
            id: "analytical-thinking",
            name: "Analytical Thinking",
            home: "critical",
            categories: ["critical"],
            desc: "Breaking complex information into smaller parts to understand relationships, patterns, and underlying causes."
        },
        {
            id: "question-assumptions",
            name: "Questioning Assumptions",
            home: "critical",
            categories: ["critical"],
            desc: "Challenging accepted ideas and examining the reasoning or evidence behind them."
        },
        {
            id: "connecting-ideas",
            name: "Connecting Disparate Ideas",
            home: "critical",
            categories: ["critical", "creative"],
            desc: "Recognizing relationships between seemingly unrelated concepts to develop new perspectives and insights."
        },
        {
            id: "problem-solving",
            name: "Problem-Solving",
            home: "critical",
            categories: ["critical", "ai"],
            desc: "Identifying the root of a problem, evaluating possible solutions, and selecting an effective course of action."
        },

        // 7. Project Management & Economics
        {
            id: "project-mgmt",
            name: "Project Management",
            home: "management",
            categories: ["management"],
            desc: "Planning tasks, coordinating resources, managing progress, and taking projects from initial ideas to completion."
        },
        {
            id: "econ-research",
            name: "Economic Research",
            home: "management",
            categories: ["management", "research"],
            desc: "Investigating economic issues, theories, trends, and real-world developments through research and evidence."
        },
        {
            id: "econ-data",
            name: "Economic Data Exploration",
            home: "management",
            categories: ["management", "research", "critical"],
            desc: "Exploring economic datasets to understand trends, distributions, relationships, and potential insights."
        }
    ];

    const namespace = "http://www.w3.org/2000/svg";
    const section = document.querySelector(".skills-cloud");
    if (!section) return;
    const buttons = [];
    const categories = section.querySelector(".skills-cloud-categories");
    const stage = section.querySelector(".skills-cloud-stage");
    const stageTitle = section.querySelector("#skills-cloud-category");
    const svg = section.querySelector(".skills-geometry");
    const labels = section.querySelector(".skills-geometry-labels");
    const status = section.querySelector(".skills-cloud-announcement");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let active = 0;
    let timer;
    let visible = !("IntersectionObserver" in window);
    let hovered = false;
    let browsing = false;
    let steps = 0;
    let plotSize;
    let currentSkills = [];

    function shape(tag, attrs, className) {
        const el = document.createElementNS(namespace, tag);
        for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
        if (className) el.setAttribute("class", className);
        el.setAttribute("vector-effect", "non-scaling-stroke");
        return el;
    }

    function renderGeometry(skills, animate = true) {
        const { width, height } = stage.getBoundingClientRect();
        if (width < 1 || height < 1) return;
        plotSize = { width, height };
        svg.setAttribute("viewBox", "0 0 " + width + " " + height);
        const cx = width / 2, cy = height / 2;
        const desktop = matchMedia("(width > 760px)").matches;
        const radius = Math.min(width * (desktop ? .19 : .17), height * .38);
        const count = skills.length;
        const tipOnRight = count === 5 && TOPICS[active].id === "ai";
        // Use equal angles on a circle in CSS pixels, so resize never stretches
        // a square into a rectangle or distorts the other regular polygons.
        const startAngle = count === 2 ? Math.PI : -Math.PI / 2 + (count % 2 === 0 ? Math.PI / count : 0);
        const points = skills.map((skill, index) => {
            const angle = startAngle + index * 2 * Math.PI / count;
            const offset = Math.cos(angle);
            const side = count === 1 || offset < 1e-9 ? -1 : 1;
            return {
                skill,
                side: tipOnRight && index === 0 ? 1 : side,
                x: count === 1 ? cx : cx + radius * offset,
                y: count === 1 ? cy : cy + radius * Math.sin(angle)
            };
        });

        const labelNodes = points.map(({ skill, side }) => {
            const label = document.createElement("li");
            const text = document.createElement("span");
            label.dataset.skill = skill.id;
            label.classList.toggle("is-right", side > 0);
            text.textContent = skill.name;
            label.append(text);
            return label;
        });
        labels.replaceChildren(...labelNodes);
        points.forEach((point, i) => {
            const label = labelNodes[i];
            point.labelHalfHeight = label.getBoundingClientRect().height / 2;
            point.guideX = point.side < 0 ? width * .293 : width * .707;
            if (desktop && point.side > 0) {
                point.guideX = width - label.firstElementChild.getBoundingClientRect().width - 8;
            }
        });

        // Keep the geometry regular; use separate label rails so the outer
        // labels can align with the heading, final category and shared right edge.
        for (const side of [-1, 1]) {
            const column = points.filter(point => point.side === side).sort((a, b) => a.y - b.y);
            const low = height * .10, high = height * .90;
            const gap = Math.min(height * .18, 66, (high - low) / Math.max(1, column.length - 1));
            let next = low;
            column.forEach((point, i) => {
                if (desktop && column.length > 1) {
                    const top = column[0].labelHalfHeight + 3;
                    const bottom = height - column[column.length - 1].labelHalfHeight - 3;
                    point.labelY = top + (bottom - top) * i / (column.length - 1);
                } else {
                    point.labelY = Math.max(next, Math.min(point.y, high - (column.length - i - 1) * gap));
                    next = point.labelY + gap;
                }
            });
        }
        const ring = shape("circle", { cx, cy, r: radius }, "skills-geometry-ring");
        const ordered = points;
        const arrivals = new Map();
        const edges = [];
        let elapsed = 0;
        if (ordered.length) arrivals.set(ordered[0], 0);
        const edgeCount = ordered.length > 2 ? ordered.length : Math.max(0, ordered.length - 1);
        for (let i = 0; i < edgeCount; ++i) {
            const from = ordered[i];
            const to = ordered[(i + 1) % ordered.length];
            const distance = Math.hypot(to.x - from.x, to.y - from.y);
            const duration = Math.round(Math.max(115, Math.min(260, distance * 1.25)));
            const edge = shape("path", { d: "M" + from.x + " " + from.y + " L" + to.x + " " + to.y, pathLength: "1" }, "skills-geometry-edge");
            edge.style.setProperty("--trace-delay", elapsed + "ms");
            edge.style.setProperty("--trace-duration", duration + "ms");
            edges.push(edge);
            elapsed += duration;
            if (!arrivals.has(to)) arrivals.set(to, elapsed);
        }

        const strokePath = ordered.map((point, i) => (i ? "L" : "M") + point.x + " " + point.y).join(" ");
        const fill = ordered.length > 2 ? shape("path", { d: strokePath + " Z" }, "skills-geometry-fill") : null;
        if (fill) fill.style.setProperty("--trace-delay", elapsed + "ms");
        const when = (element, point) => {
            element.style.setProperty("--trace-delay", (arrivals.get(point) || 0) + "ms");
            return element;
        };
        const guides = points.map(point => when(shape("line", {
            x1: point.guideX, y1: point.labelY, x2: point.x, y2: point.y
        }, "skills-geometry-guide"), point));
        const dots = points.map(point => when(shape("circle", {
            cx: point.x, cy: point.y, r: "2.7"
        }, "skills-geometry-node"), point));
        svg.replaceChildren(ring, ...(fill ? [fill] : []), ...guides, ...edges, ...dots);
        points.forEach((point, i) => {
            const label = labelNodes[i];
            label.style.setProperty("--skill-y", point.labelY / height * 100 + "%");
            when(label, point);
        });
        if (!animate) {
            stage.querySelectorAll("[style*='--trace-delay']").forEach(el => { el.style.animation = "none"; });
        }
    }

    function schedule() {
        clearTimeout(timer);
        if (visible && !browsing && !hovered && !document.hidden && !reduced.matches
            && steps < TOPICS.length - 1 && !section.querySelector(":focus-visible")) {
            timer = setTimeout(() => {
                steps += 1;
                select((active + 1) % TOPICS.length);
            }, 7200);
        }
    }

    function select(index, manual = false) {
        if (manual) browsing = true;
        buttons[active]?.setAttribute("aria-pressed", "false");
        active = index;
        buttons[active].setAttribute("aria-pressed", "true");
        const topic = TOPICS[active];
        currentSkills = SKILLS.filter(({ categories }) => categories.includes(topic.id));
        stageTitle.textContent = topic.name;
        renderGeometry(currentSkills);
        if (manual) status.textContent = topic.name + ". " + currentSkills.length + " skills.";
        schedule();
    }

    TOPICS.forEach((topic, i) => {
        const button = document.createElement("button");
        const number = document.createElement("span");
        const text = document.createElement("span");
        const cue = document.createElement("span");
        button.className = "skills-cloud-category ui-button ui-button--tab";
        button.dataset.category = topic.id;
        button.type = "button";
        button.setAttribute("aria-pressed", "false");
        button.setAttribute("aria-controls", "skills-cloud-stage");
        number.className = "skills-category-index";
        number.textContent = String(i + 1).padStart(2, "0");
        number.setAttribute("aria-hidden", "true");
        text.textContent = topic.name;
        cue.className = "skills-category-cue";
        cue.textContent = "\u2197";
        cue.setAttribute("aria-hidden", "true");
        button.append(number, text, cue);
        button.addEventListener("click", () => select(i, true));
        buttons.push(button);
        categories.append(button);
    });

    section.addEventListener("pointerenter", event => {
        if (event.pointerType !== "touch") { hovered = true; schedule(); }
    });
    section.addEventListener("pointerleave", () => { hovered = false; schedule(); });
    section.addEventListener("focusin", schedule);
    section.addEventListener("focusout", () => queueMicrotask(schedule));
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener("change", schedule);
    if ("IntersectionObserver" in window) {
        new IntersectionObserver(([entry]) => {
            visible = entry.intersectionRatio >= .25;
            stage.classList.toggle("is-visible", visible);
            schedule();
        }, { threshold: .25, rootMargin: "-68px 0px 0px" }).observe(stage);
    }
    stage.classList.toggle("is-visible", visible);
    select(0);
    if ("ResizeObserver" in window) {
        new ResizeObserver(() => {
            const { width, height } = stage.getBoundingClientRect();
            if (!plotSize || Math.abs(width - plotSize.width) > .25 || Math.abs(height - plotSize.height) > .25) {
                renderGeometry(currentSkills, !plotSize);
            }
        }).observe(stage);
    }
})();
