export function asJsonObject<T>(value: unknown): T {
  if (value && typeof value === 'object' && 'response' in value) {
    return (value as { response: T }).response;
  }

  if (value && typeof value === 'object' && 'choices' in value) {
    const choices = (value as { choices?: Array<{ message?: { content?: unknown } }> }).choices;
    const content = choices?.[0]?.message?.content;
    if (typeof content === 'string') return parseJsonText<T>(content);
    if (content && typeof content === 'object') return content as T;
  }

  if (typeof value === 'string') return parseJsonText<T>(value);
  return value as T;
}

function parseJsonText<T>(text: string): T {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');
  return JSON.parse(cleaned) as T;
}
