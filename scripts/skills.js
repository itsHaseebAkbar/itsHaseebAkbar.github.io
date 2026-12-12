(function initSkillsKnowledgeGraph() {
    // 7 Categories: Critical & Strategic Thinking anchored at exact center (0.50, 0.50),
    // surrounded by a regular hexagonal ring of the remaining 6 domains (radius R = 0.36)
    const CATEGORIES = (() => {
        const cx = 0.50;
        const cy = 0.50;
        const rx = 0.35;
        const ry = 0.37;
        const hexRing = [
            { id: "research", name: "Research & Intelligence", color: "#38bdf8", deg: -90 },
            { id: "academic", name: "Academic Writing & Documentation", color: "#fbbf24", deg: -30 },
            { id: "productivity", name: "Digital Productivity & Data Management", color: "#2dd4bf", deg: 30 },
            { id: "management", name: "Project Management & Economics", color: "#fb923c", deg: 90 },
            { id: "creative", name: "Creative Development & Storytelling", color: "#f472b6", deg: 150 },
            { id: "ai", name: "AI & Intelligent Workflows", color: "#34d399", deg: -150 }
        ];

        return [
            ...hexRing.map((item) => {
                const rad = (item.deg * Math.PI) / 180;
                return {
                    id: item.id,
                    name: item.name,
                    color: item.color,
                    ax: cx + rx * Math.cos(rad),
                    ay: cy + ry * Math.sin(rad)
                };
            }),
            {
                id: "critical",
                name: "Critical & Strategic Thinking",
                color: getComputedStyle(document.documentElement).getPropertyValue("--accent-frost").trim() || "#e6f1ff",
                ax: cx,
                ay: cy
            }
        ];
    })();

    // All 28 Skills mapped to their categories
    const SKILLS = [
        // 1. AI & Intelligent Workflows
        {
            id: "prompt-design",
            name: "Prompt & Instruction Design",
            home: "ai",
            categories: ["ai"],
            ox: -0.08, oy: -0.09,
            desc: "Designing clear, structured prompts and instructions to guide AI systems toward accurate, relevant, and useful outputs."
        },
        {
            id: "ai-dev",
            name: "AI-Assisted Development",
            home: "ai",
            categories: ["ai"],
            ox: 0.10, oy: -0.09,
            desc: "Using AI tools to plan, build, improve, and troubleshoot digital projects and applications."
        },
        {
            id: "ai-problem",
            name: "AI-Guided Problem Solving",
            home: "ai",
            categories: ["ai"],
            ox: -0.08, oy: 0.08,
            desc: "Using AI to explore problems, evaluate possible solutions, and develop practical approaches."
        },
        {
            id: "human-ai",
            name: "Human-AI Collaboration",
            home: "ai",
            categories: ["ai"],
            ox: 0.09, oy: 0.08,
            desc: "Combining human judgment, creativity, and decision-making with AI capabilities to complete complex tasks."
        },

        // 2. Research & Intelligence
        {
            id: "web-research",
            name: "Web & Advanced Search Research",
            home: "research",
            categories: ["research"],
            ox: -0.15, oy: -0.05,
            desc: "Finding relevant information through targeted searches, research techniques, and online resources."
        },
        {
            id: "data-collection",
            name: "Data Collection",
            home: "research",
            categories: ["research"],
            ox: 0.00, oy: -0.06,
            desc: "Gathering structured information from websites, public sources, documents, and digital platforms."
        },
        {
            id: "source-verify",
            name: "Source Comparison & Verification",
            home: "research",
            categories: ["research"],
            ox: 0.15, oy: -0.05,
            desc: "Comparing multiple sources to assess information accuracy, consistency, and reliability."
        },
        {
            id: "research-org",
            name: "Research Data Organization",
            home: "research",
            categories: ["research"],
            ox: -0.10, oy: 0.08,
            desc: "Structuring research findings into organized, accessible, and usable datasets."
        },
        {
            id: "research-analysis",
            name: "Research-Based Analysis",
            home: "research",
            categories: ["research", "management", "critical"],
            crossLabel: "Research-Based Analysis ↔ Economics & Analytical Thinking",
            ox: 0.10, oy: 0.08,
            desc: "Examining collected information to identify patterns, relationships, insights, and meaningful conclusions."
        },

        // 3. Academic Writing & Documentation
        {
            id: "academic-writing",
            name: "Academic Writing & Editing",
            home: "academic",
            categories: ["academic"],
            ox: -0.14, oy: -0.09,
            desc: "Developing and refining academic content for clarity, coherence, structure, and formal writing standards."
        },
        {
            id: "paraphrasing",
            name: "Plagiarism Reduction & Paraphrasing",
            home: "academic",
            categories: ["academic"],
            ox: -0.05, oy: 0.08,
            desc: "Rewriting and refining source-based content while preserving meaning, improving originality, and maintaining appropriate attribution."
        },
        {
            id: "research-docs",
            name: "Research Documentation",
            home: "academic",
            categories: ["academic"],
            ox: -0.15, oy: 0.06,
            desc: "Preparing structured research documents with appropriate formatting, references, citations, and supporting material."
        },

        // 4. Digital Productivity & Data Management
        {
            id: "google-workspace",
            name: "Google Workspace",
            home: "productivity",
            categories: ["productivity"],
            ox: -0.06, oy: 0.09,
            desc: "Using Google Docs, Sheets, Slides, Drive, and related tools to create, manage, and collaborate on digital work."
        },
        {
            id: "data-organization",
            name: "Data Organization",
            home: "productivity",
            categories: ["productivity", "research"],
            crossLabel: "Data Organization ↔ Research & Intelligence",
            ox: -0.13, oy: -0.09,
            desc: "Arranging information systematically so it is easier to access, understand, maintain, and use."
        },

        // 5. Creative Development & Storytelling
        {
            id: "scriptwriting",
            name: "Scriptwriting",
            home: "creative",
            categories: ["creative"],
            ox: -0.08, oy: -0.09,
            desc: "Developing structured scripts for videos and other content, combining research, dialogue, pacing, and presentation."
        },
        {
            id: "storytelling",
            name: "Storytelling",
            home: "creative",
            categories: ["creative"],
            ox: -0.08, oy: 0.09,
            desc: "Communicating ideas through compelling narratives that create interest, emotion, and understanding."
        },
        {
            id: "narrative-dev",
            name: "Narrative Development",
            home: "creative",
            categories: ["creative"],
            crossLabel: "Narrative Development ↔ Scriptwriting & Storytelling",
            ox: 0.07, oy: 0.10,
            desc: "Building a coherent flow of ideas, events, and information that gives content direction and impact."
        },
        {
            id: "creative-concept",
            name: "Creative Concept Development",
            home: "creative",
            categories: ["creative", "critical"],
            crossLabel: "Creative Concept Development ↔ Strategic Thinking",
            ox: 0.09, oy: -0.08,
            desc: "Turning original ideas into clear concepts, creative directions, and practical content or project plans."
        },

        // 6. Critical & Strategic Thinking
        {
            id: "critical-thinking",
            name: "Critical Thinking",
            home: "critical",
            categories: ["critical"],
            ox: 0.00, oy: -0.11,
            desc: "Evaluating information, arguments, and situations logically instead of accepting assumptions at face value."
        },
        {
            id: "strategic-thinking",
            name: "Strategic Thinking",
            home: "critical",
            categories: ["critical"],
            ox: 0.13, oy: -0.07,
            desc: "Understanding broader objectives, anticipating challenges, and choosing approaches that support long-term goals."
        },
        {
            id: "creative-thinking",
            name: "Creative Thinking",
            home: "critical",
            categories: ["critical"],
            ox: 0.15, oy: 0.03,
            desc: "Generating original ideas and exploring unconventional approaches to challenges and opportunities."
        },
        {
            id: "analytical-thinking",
            name: "Analytical Thinking",
            home: "critical",
            categories: ["critical"],
            ox: 0.10, oy: 0.11,
            desc: "Breaking complex information into smaller parts to understand relationships, patterns, and underlying causes."
        },
        {
            id: "question-assumptions",
            name: "Questioning Assumptions",
            home: "critical",
            categories: ["critical"],
            crossLabel: "Questioning Assumptions ↔ Critical Thinking",
            ox: -0.05, oy: 0.12,
            desc: "Challenging accepted ideas and examining the reasoning or evidence behind them."
        },
        {
            id: "connecting-ideas",
            name: "Connecting Disparate Ideas",
            home: "critical",
            categories: ["critical", "creative"],
            crossLabel: "Connecting Disparate Ideas ↔ Creative & Analytical Thinking",
            ox: -0.15, oy: 0.04,
            desc: "Recognizing relationships between seemingly unrelated concepts to develop new perspectives and insights."
        },
        {
            id: "problem-solving",
            name: "Problem-Solving",
            home: "critical",
            categories: ["critical", "ai"],
            crossLabel: "Problem-Solving ↔ AI & Intelligent Workflows",
            ox: -0.13, oy: -0.07,
            desc: "Identifying the root of a problem, evaluating possible solutions, and selecting an effective course of action."
        },

        // 7. Project Management & Economics
        {
            id: "project-mgmt",
            name: "Project Management",
            home: "management",
            categories: ["management"],
            ox: -0.16, oy: -0.02,
            desc: "Planning tasks, coordinating resources, managing progress, and taking projects from initial ideas to completion."
        },
        {
            id: "econ-research",
            name: "Economic Research",
            home: "management",
            categories: ["management", "research"],
            crossLabel: "Economic Research ↔ Research & Intelligence",
            ox: 0.00, oy: -0.09,
            desc: "Investigating economic issues, theories, trends, and real-world developments through research and evidence."
        },
        {
            id: "econ-data",
            name: "Economic Data Exploration",
            home: "management",
            categories: ["management", "research", "critical"],
            crossLabel: "Economic Data Exploration ↔ Research & Intelligence; Analytical Thinking",
            ox: 0.16, oy: -0.02,
            desc: "Exploring economic datasets to understand trends, distributions, relationships, and potential insights."
        }
    ];

    function bootGraph() {
        const canvas = document.getElementById("sc-constellation-canvas");
        const hoverCard = document.getElementById("sc-hover-card");
        const skyCard = document.getElementById("sc-sky-card");

        if (!canvas || !hoverCard || !skyCard) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        let selectedNode = null;
        let hoveredNode = null;
        let graphNodes = [];
        const palette = window.portfolioPalette;
        const wordRuns = new Map();

        function fillLabel(text, x, y, fallback) {
            if (!palette) {
                ctx.fillStyle = fallback;
                ctx.fillText(text, x, y);
                return;
            }
            const key = ctx.font + "|" + text;
            if (!wordRuns.has(key)) {
                const matches = [...text.matchAll(/\S+/gu)];
                wordRuns.set(key, matches.map((match, index) => ({
                    word: match[0],
                    prefix: text.slice(0, match.index),
                    color: palette.wordColor("skill:" + text, index)
                })));
            }

            ctx.save();
            const start = ctx.textAlign === "center" ? x - ctx.measureText(text).width / 2 : x;
            ctx.textAlign = "left";
            for (const part of wordRuns.get(key)) {
                ctx.fillStyle = part.color;
                ctx.fillText(part.word, start + ctx.measureText(part.prefix).width, y);
            }
            ctx.restore();
        }
        let ambientParticles = [];
        let clock = 0;
        let lastFrameTime = performance.now();

        // Soft pointer spotlight on card container
        skyCard.addEventListener("pointermove", (e) => {
            const rect = skyCard.getBoundingClientRect();
            skyCard.style.setProperty("--mx", `${e.clientX - rect.left}px`);
            skyCard.style.setProperty("--my", `${e.clientY - rect.top}px`);
        });

        function initParticles() {
            ambientParticles = Array.from({ length: 70 }, (_, i) => ({
                color: palette?.particle(i + 3) ?? "#f4f4f8",
                x: Math.random(),
                y: Math.random(),
                r: Math.random() * 1.15 + 0.35,
                alpha: Math.random() * 0.28 + 0.08
            }));
        }

        function initGraphNodes() {
            graphNodes = [];
            const catLookup = {};

            CATEGORIES.forEach((cat) => {
                const node = {
                    type: "category",
                    id: cat.id,
                    label: cat.name,
                    color: cat.color,
                    baseNx: cat.ax,
                    baseNy: cat.ay,
                    nx: cat.ax,
                    ny: cat.ay,
                    x: null,
                    y: null
                };
                catLookup[cat.id] = node;
                graphNodes.push(node);
            });

            SKILLS.forEach((skill, idx) => {
                const homeCat = catLookup[skill.home];
                const bx = Math.max(0.06, Math.min(0.80, homeCat.baseNx + skill.ox));
                const by = Math.max(0.08, Math.min(0.92, homeCat.baseNy + skill.oy));
                const angle = (idx * 2.39996) % (Math.PI * 2);
                const roamSpeed = (52 + (idx % 5) * 9) * 0.2625;

                graphNodes.push({
                    type: "skill",
                    id: skill.id,
                    label: skill.name,
                    crossLabel: skill.crossLabel || skill.name,
                    desc: skill.desc,
                    home: skill.home,
                    categories: skill.categories,
                    color: homeCat.color,
                    baseNx: bx,
                    baseNy: by,
                    nx: bx,
                    ny: by,
                    x: null,
                    y: null,
                    vx: Math.cos(angle) * roamSpeed,
                    vy: Math.sin(angle) * roamSpeed,
                    roamSpeed,
                    speed: (0.55 + (idx % 4) * 0.12) * 0.2625,
                    phase: idx * 0.85,
                    phase2: idx * 1.37 + 0.4
                });
            });
        }

        function resizeCanvas() {
            const rect = canvas.parentElement.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = rect.width * dpr;
            canvas.height = rect.height * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            if (selectedNode?.type === "skill") {
                selectedNode.x = Math.max(28, Math.min(getSkillMaxX(selectedNode, rect.width), selectedNode.x));
                selectedNode.y = Math.max(36, Math.min(rect.height - 28, selectedNode.y));
                showDossierCard(selectedNode, selectedNode.x, selectedNode.y);
            }
        }

        function getSkillMaxX(node, w) {
            ctx.font = "600 11.2px 'JetBrains Mono', monospace";
            const textW = ctx.measureText(node.label).width;
            return Math.max(80, w - textW - 26);
        }

        // Compute exact bounding box and edge intersection for category label pills
        function getCategoryBox(cat) {
            ctx.save();
            ctx.font = "700 11.2px 'Space Grotesk', sans-serif";
            const textW = ctx.measureText(cat.label.toUpperCase()).width;
            ctx.restore();
            const w = textW + 22;
            const h = 23;
            return {
                cx: cat.x,
                cy: cat.y,
                halfW: w * 0.5,
                halfH: h * 0.5
            };
        }

        function getCategoryAnchorPoint(fromX, fromY, cat) {
            const box = getCategoryBox(cat);
            const dx = fromX - box.cx;
            const dy = fromY - box.cy;
            if (Math.abs(dx) < 0.001 && Math.abs(dy) < 0.001) {
                return { x: box.cx, y: box.cy };
            }
            const scaleX = Math.abs(dx) > 0.001 ? box.halfW / Math.abs(dx) : Infinity;
            const scaleY = Math.abs(dy) > 0.001 ? box.halfH / Math.abs(dy) : Infinity;
            const t = Math.min(scaleX, scaleY);
            return {
                x: box.cx + dx * t,
                y: box.cy + dy * t
            };
        }

        // Frosted glass card shown strictly when a skill is clicked
        function showDossierCard(node, anchorX, anchorY) {
            if (!node || node.type !== "skill") {
                hoverCard.classList.remove("visible");
                return;
            }

            const rect = canvas.getBoundingClientRect();
            hoverCard.style.setProperty("--tip-color", node.color);
            const pillsEl = document.getElementById("sc-hover-pills");

            pillsEl.innerHTML = node.categories
                .map((cid) => {
                    const cat = CATEGORIES.find((c) => c.id === cid);
                    if (!cat) return "";
                    return `<span class="sc-hover-pill" style="--pill-color:${cat.color};">${cat.name}</span>`;
                })
                .join("");
            document.getElementById("sc-hover-title").textContent = node.crossLabel;
            document.getElementById("sc-hover-desc").textContent = node.desc;

            const placeLeft = anchorX > rect.width * 0.56;
            let tipX = placeLeft
                ? Math.max(16, anchorX - 372)
                : Math.min(rect.width - 366, Math.max(16, anchorX + 22));
            let tipY = Math.min(rect.height - 175, Math.max(16, anchorY - 28));
            if (rect.width < 600) {
                const inset = 12;
                const tipWidth = hoverCard.offsetWidth;
                const tipHeight = hoverCard.offsetHeight;
                const preferredX = placeLeft ? anchorX - tipWidth - 22 : anchorX + 22;
                const preferredY = anchorY + tipHeight + 22 < rect.height
                    ? anchorY + 12
                    : anchorY - tipHeight - 12;
                tipX = Math.max(inset, Math.min(rect.width - tipWidth - inset, preferredX));
                tipY = Math.max(inset, Math.min(rect.height - tipHeight - inset, preferredY));
            }

            hoverCard.style.left = `${tipX}px`;
            hoverCard.style.top = `${tipY}px`;
            hoverCard.classList.add("visible");
        }

        function selectNode(node) {
            selectedNode = node;
            if (!node) {
                skyCard.style.setProperty("--accent-color", "#38bdf8");
                showDossierCard(null);
                return;
            }
            skyCard.style.setProperty("--accent-color", node.color);
            if (node.type === "skill") {
                showDossierCard(node, node.x, node.y);
            } else {
                showDossierCard(null);
            }
        }

        // Crisp pill badge behind text labels
        function drawLabelPill(text, x, y, options) {
            const {
                font,
                textColor,
                bgColor,
                borderColor,
                paddingX = 9,
                paddingY = 4,
                radius = 7,
                align = "center"
            } = options;

            ctx.save();
            ctx.font = font;
            const metrics = ctx.measureText(text);
            const boxW = metrics.width + paddingX * 2;
            const boxH = 14 + paddingY * 2;
            const rx = align === "left" ? x : x - boxW / 2;
            const ry = y - boxH / 2;

            ctx.beginPath();
            ctx.roundRect(rx, ry, boxW, boxH, radius);
            ctx.fillStyle = bgColor;
            ctx.fill();

            if (borderColor) {
                ctx.strokeStyle = borderColor;
                ctx.lineWidth = 1.1;
                ctx.stroke();
            }

            ctx.textAlign = align === "left" ? "left" : "center";
            ctx.textBaseline = "middle";
            const textX = align === "left" ? rx + paddingX : x;
            fillLabel(text, textX, y + 0.5, textColor);
            ctx.restore();
        }

        function drawGlowingBeam(x1, y1, x2, y2, color) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);

            // Outer soft colored aura
            ctx.strokeStyle = color;
            ctx.lineWidth = 5.5;
            ctx.globalAlpha = 0.28;
            ctx.shadowColor = color;
            ctx.shadowBlur = 18;
            ctx.stroke();

            // Main glowing colored beam
            ctx.globalAlpha = 0.96;
            ctx.lineWidth = 2.2;
            ctx.stroke();

            // Crisp white inner filament
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.strokeStyle = "#ffffff";
            ctx.globalAlpha = 0.72;
            ctx.lineWidth = 0.9;
            ctx.stroke();
            ctx.restore();
        }

        function renderGraph(now) {
            const rect = canvas.parentElement.getBoundingClientRect();
            const w = rect.width;
            const h = rect.height;
            ctx.clearRect(0, 0, w, h);

            const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
            lastFrameTime = now;
            clock += dt;

            // Subtle background starlight particles
            ambientParticles.forEach((p) => {
                ctx.beginPath();
                ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2);
                ctx.save();
                ctx.globalAlpha *= p.alpha;
                ctx.fillStyle = p.color;
                ctx.fill();
                ctx.restore();
            });

            // Update full-box roaming coordinates for skills & drifting anchors for categories
            const catNodes = {};
            ctx.font = "600 11.2px 'JetBrains Mono', monospace";
            const skillMetrics = new Map();

            graphNodes.forEach((node) => {
                const isFrozen =
                    (selectedNode && selectedNode.id === node.id) ||
                    (hoveredNode && hoveredNode.id === node.id);

                if (node.type === "category") {
                    node.nx = node.baseNx;
                    node.ny = node.baseNy;
                    node.x = node.id === "critical" ? w * 0.5 : Math.max(95, Math.min(w - 95, node.nx * w));
                    node.y = node.id === "critical" ? h * 0.5 : Math.max(46, Math.min(h - 34, node.ny * h));
                    catNodes[node.id] = node;
                } else {
                    const minX = 28;
                    const maxX = getSkillMaxX(node, w);
                    const minY = 36;
                    const maxY = h - 28;

                    if (node.x === null || node.y === null) {
                        node.x = Math.max(minX, Math.min(maxX, node.baseNx * w));
                        node.y = Math.max(minY, Math.min(maxY, node.baseNy * h));
                    }

                    if (!isFrozen) {
                        // Smooth organic curve steering so skills roam all over the box
                        const steer = Math.sin(clock * node.speed + node.phase) * 0.85 * dt;
                        const cosS = Math.cos(steer);
                        const sinS = Math.sin(steer);
                        const nvx = node.vx * cosS - node.vy * sinS;
                        const nvy = node.vx * sinS + node.vy * cosS;

                        const mag = Math.hypot(nvx, nvy) || 1;
                        node.vx = (nvx / mag) * node.roamSpeed;
                        node.vy = (nvy / mag) * node.roamSpeed;

                        node.x += node.vx * dt;
                        node.y += node.vy * dt;

                        if (node.x <= minX) {
                            node.x = minX;
                            node.vx = Math.abs(node.vx);
                        } else if (node.x >= maxX) {
                            node.x = maxX;
                            node.vx = -Math.abs(node.vx);
                        }

                        if (node.y <= minY) {
                            node.y = minY;
                            node.vy = Math.abs(node.vy);
                        } else if (node.y >= maxY) {
                            node.y = maxY;
                            node.vy = -Math.abs(node.vy);
                        }
                    } else {
                        node.x = Math.max(minX, Math.min(maxX, node.x));
                        node.y = Math.max(minY, Math.min(maxY, node.y));
                    }

                    const labelW = ctx.measureText(node.label).width + 26;
                    skillMetrics.set(node.id, {
                        halfW: labelW * 0.52,
                        halfH: 22,
                        cx: node.x + labelW * 0.44,
                        cy: node.y
                    });
                }
            });

            // Distance-aware steering across skills and categories using actual label & node spacing
            const skillNodes = graphNodes.filter((n) => n.type === "skill");
            for (let i = 0; i < skillNodes.length; i++) {
                const a = skillNodes[i];
                const aFrozen =
                    (selectedNode && selectedNode.id === a.id) ||
                    (hoveredNode && hoveredNode.id === a.id);
                const mA = skillMetrics.get(a.id);
                if (!mA || aFrozen) continue;

                let steerX = 0;
                let steerY = 0;

                // Distance check against other skills
                for (let j = 0; j < skillNodes.length; j++) {
                    if (i === j) continue;
                    const b = skillNodes[j];
                    const mB = skillMetrics.get(b.id);
                    if (!mB) continue;

                    const safeDistX = (mA.halfW + mB.halfW + 18) * 1.4;
                    const safeDistY = (mA.halfH + mB.halfH + 14) * 1.4;
                    const dx = mA.cx - mB.cx;
                    const dy = mA.cy - mB.cy;

                    const normDist = Math.hypot(dx / safeDistX, dy / safeDistY);
                    if (normDist < 1) {
                        const urgency = Math.pow(1 - normDist, 1.35);
                        const invLen = Math.hypot(dx, dy) || 1;
                        steerX += (dx / invLen) * urgency * 76 * 1.4 * dt;
                        steerY += (dy / invLen) * urgency * 92 * 1.4 * dt;
                    }
                }
                // Distance check against category label boxes
                Object.values(catNodes).forEach((cat) => {
                    const box = getCategoryBox(cat);
                    const catHalfW = (box.halfW + 18) * 1.4;
                    const catHalfH = (box.halfH + 16) * 1.4;
                    const dx = mA.cx - box.cx;
                    const dy = mA.cy - box.cy;

                    const normDist = Math.hypot(dx / catHalfW, dy / catHalfH);
                    if (normDist < 1) {
                        const urgency = Math.pow(1 - normDist, 1.35);
                        const invLen = Math.hypot(dx, dy) || 1;
                        steerX += (dx / invLen) * urgency * 84 * 1.4 * dt;
                        steerY += (dy / invLen) * urgency * 84 * 1.4 * dt;
                    }
                });

                if (steerX !== 0 || steerY !== 0) {
                    a.vx += steerX;
                    a.vy += steerY;
                    const magA = Math.hypot(a.vx, a.vy) || 1;
                    a.vx = (a.vx / magA) * a.roamSpeed;
                    a.vy = (a.vy / magA) * a.roamSpeed;
                }
            }

            if (selectedNode && selectedNode.type === "skill") {
                showDossierCard(selectedNode, selectedNode.x, selectedNode.y);
            }

            const focusNode = hoveredNode || selectedNode;
            // 1. Draw glowing beams attached directly to the perimeter of each category box
            if (focusNode) {
                graphNodes.forEach((node) => {
                    if (node.type !== "skill") return;

                    node.categories.forEach((catId) => {
                        const targetCat = catNodes[catId];
                        if (!targetCat) return;

                        const isSkillEdge = focusNode.type === "skill" && focusNode.id === node.id;
                        const isCategoryEdge = focusNode.type === "category" && focusNode.id === catId;

                        if (isSkillEdge || isCategoryEdge) {
                            const beamColor = isSkillEdge ? targetCat.color : node.color;
                            const anchor = getCategoryAnchorPoint(node.x, node.y, targetCat);
                            drawGlowingBeam(node.x, node.y, anchor.x, anchor.y, beamColor);
                        }
                    });
                });
            }

            // 2. Sort nodes so active/hovered/related nodes render crisply on top
            const orderedNodes = [...graphNodes].sort((a, b) => {
                const score = (n) => {
                    if (hoveredNode && hoveredNode.id === n.id) return 5;
                    if (selectedNode && selectedNode.id === n.id) return 4;
                    if (
                        focusNode &&
                        focusNode.type === "skill" &&
                        n.type === "category" &&
                        focusNode.categories.includes(n.id)
                    ) return 3;
                    if (
                        focusNode &&
                        focusNode.type === "category" &&
                        n.type === "skill" &&
                        n.categories.includes(focusNode.id)
                    ) return 3;
                    return 0;
                };
                return score(a) - score(b);
            });

            // 3. Draw all Categories and Skills
            orderedNodes.forEach((node) => {
                const isSelected = selectedNode && selectedNode.id === node.id;
                const isHovered = hoveredNode && hoveredNode.id === node.id;

                const isAttachedCategory =
                    focusNode &&
                    focusNode.type === "skill" &&
                    node.type === "category" &&
                    focusNode.categories.includes(node.id);

                const isAttachedSkill =
                    focusNode &&
                    focusNode.type === "category" &&
                    node.type === "skill" &&
                    node.categories.includes(focusNode.id);

                const isHighlighted = isSelected || isHovered || isAttachedCategory || isAttachedSkill;

                ctx.save();
                ctx.globalAlpha = focusNode ? (isHighlighted ? 1 : 0.42) : 1;

                if (node.type === "category") {
                    drawLabelPill(node.label.toUpperCase(), node.x, node.y, {
                        font: "700 11.2px 'Space Grotesk', sans-serif",
                        textColor: "#ffffff",
                        bgColor: isHighlighted ? "rgba(10, 12, 18, 0.96)" : "rgba(11, 13, 20, 0.88)",
                        borderColor: isHighlighted ? node.color : `${node.color}70`,
                        paddingX: 11,
                        paddingY: 4.5,
                        radius: 8,
                        align: "center"
                    });
                } else {
                    if (isHighlighted) {
                        ctx.beginPath();
                        ctx.arc(node.x, node.y, isSelected || isHovered ? 13.5 : 10.5, 0, Math.PI * 2);
                        ctx.fillStyle = `${node.color}38`;
                        ctx.shadowColor = node.color;
                        ctx.shadowBlur = 18;
                        ctx.fill();
                        ctx.shadowBlur = 0;
                    }

                    ctx.beginPath();
                    ctx.arc(node.x, node.y, isSelected || isHovered ? 6.2 : 4.6, 0, Math.PI * 2);
                    ctx.fillStyle = isSelected || isHovered ? "#ffffff" : isAttachedSkill ? node.color : "#f4f4f8";
                    ctx.fill();
                    ctx.lineWidth = 1.6;
                    ctx.strokeStyle = node.color;
                    ctx.stroke();

                    // Skill label positioned to the right side of the node dot
                    if (isHighlighted) {
                        drawLabelPill(node.label, node.x + 12, node.y, {
                            font: "600 11.2px 'JetBrains Mono', monospace",
                            textColor: "#ffffff",
                            bgColor: "rgba(9, 10, 15, 0.95)",
                            borderColor: node.color,
                            paddingX: 9,
                            paddingY: 3.5,
                            radius: 6,
                            align: "left"
                        });
                    } else {
                        ctx.font = "500 11px 'JetBrains Mono', monospace";
                        ctx.textAlign = "left";
                        ctx.textBaseline = "middle";
                        fillLabel(node.label, node.x + 11, node.y + 0.5, "#f4f4f8");
                    }
                }

                ctx.restore();
            });

            requestAnimationFrame(renderGraph);
        }

        // Hit-test both the node circle and its label area
        function getHitNode(mx, my) {
            let best = null;
            let bestScore = Infinity;

            graphNodes.forEach((node) => {
                if (node.type === "category") {
                    const box = getCategoryBox(node);
                    if (Math.abs(mx - box.cx) <= box.halfW + 4 && Math.abs(my - box.cy) <= box.halfH + 4) {
                        const d = Math.hypot(mx - box.cx, my - box.cy);
                        if (d < bestScore) {
                            bestScore = d;
                            best = node;
                        }
                    }
                } else {
                    const distToNode = Math.hypot(mx - node.x, my - node.y);
                    if (distToNode < 22 && distToNode < bestScore) {
                        bestScore = distToNode;
                        best = node;
                    }

                    ctx.font = "600 11.2px 'JetBrains Mono', monospace";
                    const textW = ctx.measureText(node.label).width;
                    if (mx >= node.x - 8 && mx <= node.x + 18 + textW && Math.abs(my - node.y) <= 13) {
                        const d = Math.abs(my - node.y) + 8;
                        if (d < bestScore) {
                            bestScore = d;
                            best = node;
                        }
                    }
                }
            });

            return best;
        }

        // Pointer hover stops movement of any category or skill and glows its relations
        canvas.addEventListener("pointermove", (e) => {
            const rect = canvas.getBoundingClientRect();
            const mx = e.clientX - rect.left;
            const my = e.clientY - rect.top;
            const hit = getHitNode(mx, my);

            if (hit) {
                hoveredNode = hit;
                canvas.style.cursor = "pointer";
            } else {
                hoveredNode = null;
                canvas.style.cursor = "default";
            }
        });

        canvas.addEventListener("pointerleave", () => {
            hoveredNode = null;
            canvas.style.cursor = "default";
        });

        // Clicking a skill opens the frosted glass detail card and locks its glowing beams
        canvas.addEventListener("click", (e) => {
            const rect = canvas.getBoundingClientRect();
            const hit = getHitNode(e.clientX - rect.left, e.clientY - rect.top);
            if (hit && selectedNode && hit.id === selectedNode.id) {
                selectNode(null);
            } else {
                selectNode(hit || null);
            }
        });

        initParticles();
        initGraphNodes();
        resizeCanvas();
        window.addEventListener("resize", resizeCanvas);
        lastFrameTime = performance.now();
        requestAnimationFrame(renderGraph);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", bootGraph);
    } else {
        bootGraph();
    }
})();