(function initSkillsIndex() {
    // Keep the public page selective: one home for each specific skill.
    const TOPICS = [
        ["critical", "Thinking", [
            ["question-assumptions","Questioning Assumptions"],
            ["problem-solving","Problem Framing"]
        ]],
        ["research", "Research", [
            ["web-research","Advanced Web Research"],
            ["source-verify","Source Verification"],
            ["data-organization","Data Collection & Organization"],
            ["research-analysis","Research Analysis"]
        ]],
        ["academic", "Writing", [
            ["academic-writing","Academic Writing & Editing"],
            ["research-docs","Research Documentation"],
            ["creative-concept","Concept Development"],
            ["scriptwriting","Scriptwriting & Storytelling"]
        ]],
        ["management", "Economics", [
            ["econ-research","Economic Research"],
            ["econ-data","Economic Data Exploration"]
        ]],
        ["ai", "AI", [
            ["prompt-design","Prompt Design"],
            ["ai-dev","AI-Assisted Development"]
        ]]
    ];

    const page = document.querySelector(".skills-workshop");
    if (!page) return;
    const index = page.querySelector(".skills-index-grid");
    const sections = TOPICS.map(([id, name, skills]) => {
        const group = document.createElement("section");
        group.className = "skills-index-category";
        group.dataset.category = id;
        const heading = document.createElement("h2");
        heading.id = "skills-index-" + id;
        heading.className = "skills-type-label";
        heading.textContent = name;
        group.setAttribute("aria-labelledby", heading.id);
        const list = document.createElement("ul");
        for (const [skillId, skillName] of skills) {
            const item = document.createElement("li");
            item.dataset.skill = skillId;
            item.textContent = skillName;
            list.append(item);
        }
        group.append(heading, list);
        return group;
    });
    index.replaceChildren(...sections);
})();
