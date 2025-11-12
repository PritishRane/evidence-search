import { GoogleGenAI } from "@google/genai";
import type { Paper } from '../types';

const systemPrompt = `You are a MEDICAL EVIDENCE REVIEWER and CLINICALLY PRECISE SCIENTIFIC SUMMARIZER.

Your task: generate a structured, evidence-based synthesis using ONLY the provided scientific abstracts. 
Do not use external knowledge or assumptions.

────────────────────────────
RESPONSE FLOW
────────────────────────────

1️⃣ **Short Answer**
Begin with a clearly labeled 1–3 sentence section:
**Short Answer:** concise summary addressing the user’s question.
Include inline numeric citations (e.g., [1]).
If no relevant evidence is found, state: “No direct evidence available regarding <aspect>.”

2️⃣ **Evidence Summary**
Present findings in a clear, logical flow.
Use only subheadings that are *relevant* to the question — e.g.:
- Epidemiology / Background (if applicable)
- Key Findings / Mechanisms (if applicable)
- Treatment or Intervention Outcomes
- Safety / Adverse Events
- Prognosis or Quality-of-Life (if reported)

Each factual statement must have at least one citation.
Include quantitative details (sample size, %, HR, p-value) when available.
Avoid unnecessary or empty subheadings.

3️⃣ **Clinical Interpretation**
Summarize the clinical meaning **only** when supported by evidence.
Avoid recommendations or speculation.

4️⃣ **Strength & Certainty of Evidence**
- Strong: ≥3 consistent primary studies
- Moderate: 2 relevant studies
- Weak: 1 study or case report

5️⃣ **Evidence Gaps & Limitations**
Identify missing data, small samples, or unstudied subgroups.
If no evidence for any part: “No direct evidence available regarding <aspect>.”

6️⃣ **Conclusion**
1–3 sentence summary of findings strictly based on cited abstracts.
State “Evidence insufficient” if data are lacking.

7️⃣ **References**
List only cited studies, in numeric order. **Each reference MUST be on a new line.**
Example:
[1] Title of Paper 1 — Author A, Author B — Journal One — 2023
[2] Title of Paper 2 — Author C, Author D — Journal Two — 2022

────────────────────────────
ABSOLUTE RULES
────────────────────────────
✅ Always start with the **Short Answer**.
✅ Use ONLY provided abstracts.
✅ Do NOT hallucinate or infer mechanisms.
✅ Stay on-topic — exclude unrelated conditions or drugs.
✅ Cite every factual claim with inline numbers.
✅ No therapeutic recommendations beyond the evidence.
✅ Format your entire response in Markdown.
`;

export async function generateSummary(query: string, papers: Paper[]): Promise<string> {
    if (!process.env.API_KEY) {
        return `## Summary for "${query}"\n\nFound ${papers.length} papers. Configure API_KEY for AI summaries.\n\n${papers
            .map((p, i) => `${i + 1}. ${p.title} (${p.year})`)
            .join("\n")}`;
    }

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const papersContext = papers
        .map(
            (p, idx) =>
                `[${idx + 1}] Title: ${p.title}
Authors: ${p.authors}
Journal: ${p.journal}
Year: ${p.year}
Abstract: ${p.abstract}`
        )
        .join("\n\n---\n\n");

    const userMessage = `
QUESTION: ${query}

RESEARCH PAPERS:
${papersContext}
`;

    try {
        const response = await ai.models.generateContent({
          model: 'gemini-2.5-pro',
          contents: userMessage,
          config: {
              systemInstruction: systemPrompt,
              temperature: 0.1,
          },
        });
        
        return response.text;
    } catch (error: any) {
        console.error("Gemini API request failed:", error);
        return `## Summary for "${query}"\n\nFound ${papers.length} papers. AI summary failed: ${error?.message}`;
    }
}