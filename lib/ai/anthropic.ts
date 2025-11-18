import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export interface Suggestion {
  content: string;
  reasoning?: string;
  confidence: number;
}

export interface SuggestionsResult {
  suggestions: Suggestion[];
  tokensUsed: number;
}

export interface ExpandResult {
  nodes: Array<{
    content: string;
    level: number;
    parentIndex: number | null;
    metadata?: { notes?: string };
  }>;
  tokensUsed: number;
}

export interface AnalysisResult {
  analysis: string;
  suggestions: string[];
  insights: string[];
}

/**
 * Generate node suggestions using Claude AI
 */
export async function generateNodeSuggestions(
  nodeContent: string,
  context: string,
  count: number = 3
): Promise<SuggestionsResult> {
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: `You are helping with mind mapping and brainstorming. Given the current node content and context, suggest ${count} related ideas that would make good child nodes.

Current Node: "${nodeContent}"
Context: ${context}

Provide exactly ${count} suggestions in the following JSON format:
{
  "suggestions": [
    {
      "content": "Suggestion text here (concise, under 50 characters)",
      "reasoning": "Why this is relevant",
      "confidence": 0.95
    }
  ]
}

Make suggestions concise, relevant, and creative. Focus on actionable and specific ideas.`,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

    // Extract JSON from response (handle markdown code blocks)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse AI response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      suggestions: parsed.suggestions || [],
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens,
    };
  } catch (error) {
    console.error('Error generating suggestions:', error);
    throw new Error('Failed to generate AI suggestions');
  }
}

/**
 * Expand a node into a hierarchical structure
 */
export async function expandNode(
  nodeContent: string,
  context: string,
  depth: number = 1,
  branchCount: number = 3
): Promise<ExpandResult> {
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `You are helping expand a mind map node. Create a hierarchical structure of related ideas.

Parent Node: "${nodeContent}"
Context: ${context}
Depth: ${depth} levels
Branches per level: ${branchCount}

Generate a tree structure in JSON format:
{
  "nodes": [
    {
      "content": "Node text (concise, under 50 characters)",
      "level": 1,
      "parentIndex": null,
      "metadata": { "notes": "Optional context or explanation" }
    }
  ]
}

Level 0 is the parent node. Level 1 are direct children, Level 2 are grandchildren, etc.
ParentIndex refers to the array index of the parent node in the nodes array.
Make it comprehensive, well-organized, and insightful.`,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse AI response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      nodes: parsed.nodes || [],
      tokensUsed: message.usage.input_tokens + message.usage.output_tokens,
    };
  } catch (error) {
    console.error('Error expanding node:', error);
    throw new Error('Failed to expand node with AI');
  }
}

/**
 * Analyze mind map structure and provide insights
 */
export async function analyzeMindMap(
  mindMapData: any,
  analysisType: 'structure' | 'gaps' | 'improvements' | 'summary'
): Promise<AnalysisResult> {
  try {
    const prompts = {
      structure: 'Analyze the structure of this mind map and provide insights on its organization, balance, and depth.',
      gaps: 'Identify potential gaps or missing connections in this mind map that could strengthen the overall concept.',
      improvements: "Suggest specific improvements to enhance this mind map's clarity, completeness, and effectiveness.",
      summary: "Provide a comprehensive summary of this mind map's key themes, connections, and insights.",
    };

    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 2048,
      messages: [
        {
          role: 'user',
          content: `${prompts[analysisType]}

Mind Map Data:
Title: ${mindMapData.title}
Description: ${mindMapData.description || 'N/A'}
Number of Nodes: ${mindMapData.nodes?.length || 0}
Number of Connections: ${mindMapData.edges?.length || 0}

Nodes: ${JSON.stringify(mindMapData.nodes?.map((n: any) => ({ content: n.content, type: n.type })) || [], null, 2)}

Provide your analysis in JSON format:
{
  "analysis": "Detailed analysis text (2-3 paragraphs)",
  "suggestions": ["Specific suggestion 1", "Specific suggestion 2", "Specific suggestion 3"],
  "insights": ["Key insight 1", "Key insight 2", "Key insight 3"]
}`,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';

    // Extract JSON from response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Failed to parse AI response');
    }

    const parsed = JSON.parse(jsonMatch[0]);

    return {
      analysis: parsed.analysis || '',
      suggestions: parsed.suggestions || [],
      insights: parsed.insights || [],
    };
  } catch (error) {
    console.error('Error analyzing mind map:', error);
    throw new Error('Failed to analyze mind map with AI');
  }
}

/**
 * Generate smart title suggestions for a mind map
 */
export async function generateTitleSuggestions(
  content: string,
  existingNodes: string[]
): Promise<string[]> {
  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 512,
      messages: [
        {
          role: 'user',
          content: `Based on this mind map content, suggest 3 concise and descriptive titles (max 50 characters each).

Initial content: "${content}"
Existing nodes: ${existingNodes.join(', ')}

Return as JSON:
{
  "titles": ["Title 1", "Title 2", "Title 3"]
}`,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);

    if (!jsonMatch) {
      return [];
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return parsed.titles || [];
  } catch (error) {
    console.error('Error generating title suggestions:', error);
    return [];
  }
}
