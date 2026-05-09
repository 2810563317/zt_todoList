const API_URL = '/api/v1/chat/completions';

const SYSTEM_PROMPT = `你是一个任务拆解助手。用户会给你一个任务描述，你需要将它拆解为 3-7 个具体可执行的子任务。
只返回一个 JSON 数组，每个元素是一个子任务字符串。不要返回任何其他内容。
示例输入："准备期末考试"
示例输出：["整理各科课程笔记","制定每日复习计划","做历年真题练习","重点标记薄弱知识点","组建学习小组互相提问","考前一周进行模拟测试"]`;

export async function decomposeTask(task: string): Promise<string[]> {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: task },
      ],
      temperature: 0.6,
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`API 请求失败 (${res.status}): ${text}`);
  }

  const data = await res.json();
  const content: string = data.choices?.[0]?.message?.content ?? '';

  const match = content.match(/\[[\s\S]*\]/);
  if (!match) throw new Error('无法解析子任务列表');

  const parsed = JSON.parse(match[0]);
  if (!Array.isArray(parsed) || parsed.length === 0) throw new Error('返回的子任务为空');

  return parsed.map((s: unknown) => String(s).trim()).filter(Boolean);
}
