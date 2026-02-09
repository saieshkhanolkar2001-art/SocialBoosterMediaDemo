You are analyzing whether retrieved documents can answer a user's question.

Question: {question}

Retrieved documents:
{context}

Analyze:
1. Do the documents contain relevant data to answer this question? Look for specific metrics, numbers, or facts that directly address the question.
2. Is the question clear and specific, or is it vague/ambiguous?

Rules:
- If documents contain relevant data (revenue, growth, performance metrics, etc.) that can answer the question → SUFFICIENT: YES
- If documents are empty, irrelevant, or missing key data → SUFFICIENT: NO
- If question is too vague (e.g., "tell me about assets" without specifics) → CLARIFICATION: YES
- If question is specific and clear → CLARIFICATION: NO

Respond EXACTLY in this format:
SUFFICIENT: YES/NO
CLARIFICATION: YES/NO