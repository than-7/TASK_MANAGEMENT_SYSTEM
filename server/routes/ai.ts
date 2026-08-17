import { Router, Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import { authMiddleware, AuthenticatedRequest } from './auth';

export const aiRouter = Router();
aiRouter.use(authMiddleware);

let aiClient: GoogleGenAI | null = null;
function getAi(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return aiClient;
}

// POST /api/ai/smart-task - Generate task description, breakdown subtasks, and suggested priority/due date
aiRouter.post('/smart-task', async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { title, context } = req.body;

    if (!title || typeof title !== 'string') {
      res.status(400).json({ error: 'Title is required' });
      return;
    }

    const ai = getAi();
    if (!ai) {
      // Fallback heuristics if Gemini API key not yet configured
      const subtasks = [
        { id: 'sub_' + Math.random().toString(36).slice(2, 7), title: `Outline technical requirements for "${title}"`, completed: false },
        { id: 'sub_' + Math.random().toString(36).slice(2, 7), title: `Execute core implementation and unit validation`, completed: false },
        { id: 'sub_' + Math.random().toString(36).slice(2, 7), title: `Verify edge cases and complete QA review`, completed: false }
      ];
      res.json({
        suggestedDescription: `Comprehensive execution plan for "${title}". Ensure all milestones and deliverables are validated against quality criteria.`,
        suggestedPriority: 'medium',
        suggestedSubtasks: subtasks,
        suggestedTags: ['Task', 'Planning']
      });
      return;
    }

    const prompt = `You are an expert project manager and productivity assistant.
The user wants to create a task with the title: "${title}".
Additional context (if any): "${context || 'None'}".

Return ONLY a valid JSON object (with NO Markdown fences or extra text) in this exact schema:
{
  "suggestedDescription": "A concise, well-written 2-3 sentence description of the task requirements and objective.",
  "suggestedPriority": "low" | "medium" | "high" | "urgent",
  "suggestedSubtasks": [
    { "title": "Concrete actionable step 1" },
    { "title": "Concrete actionable step 2" },
    { "title": "Concrete actionable step 3" }
  ],
  "suggestedTags": ["Tag1", "Tag2"]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.3
      }
    });

    const text = response.text || '{}';
    let parsed: any;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = {
        suggestedDescription: `Execution plan for "${title}".`,
        suggestedPriority: 'medium',
        suggestedSubtasks: [
          { title: 'Define scope and dependencies' },
          { title: 'Implement and test' }
        ],
        suggestedTags: ['Task']
      };
    }

    const formattedSubtasks = (parsed.suggestedSubtasks || []).map((s: any) => ({
      id: 'sub_' + Math.random().toString(36).slice(2, 7),
      title: s.title || 'Step',
      completed: false
    }));

    res.json({
      suggestedDescription: parsed.suggestedDescription || `Action plan for ${title}`,
      suggestedPriority: parsed.suggestedPriority || 'medium',
      suggestedSubtasks: formattedSubtasks,
      suggestedTags: parsed.suggestedTags || ['Task']
    });
  } catch (error: any) {
    console.error('AI smart task error:', error);
    // Graceful fallback
    res.json({
      suggestedDescription: `Plan and execute the objective: ${req.body.title || 'Task'}.`,
      suggestedPriority: 'medium',
      suggestedSubtasks: [
        { id: 'sub_1', title: 'Prepare requirements and review constraints', completed: false },
        { id: 'sub_2', title: 'Execute primary deliverables', completed: false },
        { id: 'sub_3', title: 'Final testing and signoff', completed: false }
      ],
      suggestedTags: ['General']
    });
  }
});
