import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import { buildLocalJobPosting } from "@/lib/local-engine";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const rawJd = String(body.rawJd || "").trim();

    if (!rawJd) {
      return NextResponse.json({ error: "Please provide a Job Description." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    if (!apiKey) {
      const posting = buildLocalJobPosting(rawJd);
      return NextResponse.json({ posting, mode: "demo" });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `You are an elite Head of Talent & Product Recruiter.
Given the raw job description below, produce:
1. A crisp, compelling, ready-to-publish job posting (no corporate fluff).
2. A LinkedIn announcement post written by a hiring manager that attracts top builders.
3. A structured screening rubric (must-have skills, nice-to-have skills, experience target, key hiring signals).
4. The top 4-5 best platforms to post this specific role with fitScore (0-100), clear rationale, practical postingTip, and estimatedReach.

Return valid JSON matching the schema.

RAW JOB DESCRIPTION:
${rawJd}`;

    const schema = {
      type: "object",
      properties: {
        title: { type: "string" },
        companyTagline: { type: "string" },
        location: { type: "string" },
        compensationHint: { type: "string" },
        summary: { type: "string" },
        responsibilities: { type: "array", items: { type: "string" } },
        requirements: { type: "array", items: { type: "string" } },
        niceToHaves: { type: "array", items: { type: "string" } },
        benefits: { type: "array", items: { type: "string" } },
        linkedinPost: { type: "string" },
        rubric: {
          type: "object",
          properties: {
            mustHaveSkills: { type: "array", items: { type: "string" } },
            niceToHaveSkills: { type: "array", items: { type: "string" } },
            experienceTarget: { type: "string" },
            keySignals: { type: "array", items: { type: "string" } },
          },
          required: ["mustHaveSkills", "niceToHaveSkills", "experienceTarget", "keySignals"],
        },
        platforms: {
          type: "array",
          items: {
            type: "object",
            properties: {
              platform: { type: "string" },
              category: { type: "string" },
              fitScore: { type: "number" },
              reason: { type: "string" },
              postingTip: { type: "string" },
              estimatedReach: { type: "string" },
            },
            required: ["platform", "category", "fitScore", "reason", "postingTip", "estimatedReach"],
          },
        },
      },
      required: [
        "title",
        "companyTagline",
        "location",
        "compensationHint",
        "summary",
        "responsibilities",
        "requirements",
        "niceToHaves",
        "benefits",
        "linkedinPost",
        "rubric",
        "platforms",
      ],
    };

    const response = await ai.interactions.create({
      model: "gemini-3.8-flash",
      input: prompt,
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema,
      },
    });

    const text = response.output_text;
    if (!text) {
      throw new Error("Empty response from Gemini");
    }
    const parsed = JSON.parse(text);
    return NextResponse.json({
      posting: { ...parsed, mode: "gemini" },
      mode: "gemini",
    });
  } catch (err) {
    console.error("JD Studio error:", err);
    return NextResponse.json(
      { error: "Could not generate posting. Check your API key or try again." },
      { status: 500 }
    );
  }
}
