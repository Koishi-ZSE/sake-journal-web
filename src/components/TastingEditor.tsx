import { useMemo, useState, type ChangeEventHandler } from 'react';
import type { SakeItem } from '../types';
import { buildPrompt, characterCount, fields, styleSamples, type Impressions } from '../tasting';

interface Props {
  history: SakeItem[];
  currentId?: string;
  value: string;
  onChange: ChangeEventHandler<HTMLTextAreaElement>;
  inputClass: string;
  labelClass: string;
}

export function TastingEditor({ history, currentId, value, onChange, inputClass, labelClass }: Props) {
  const [draft, setDraft] = useState<Impressions>({});
  const [status, setStatus] = useState<'idle' | 'copied' | 'manual'>('idle');
  const samples = useMemo(() => styleSamples(history, currentId), [history, currentId]);
  const prompt = buildPrompt(draft, samples);
  const count = characterCount(value);

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setStatus('copied');
    } catch {
      setStatus('manual');
    }
  }

  return (
    <div className="space-y-3">
      <details className="rounded-lg border border-gray-700 p-3">
        <summary className="cursor-pointer text-sm font-semibold text-amber-400">
          用 ChatGPT 撰寫評語
        </summary>
        <div className="mt-3 space-y-3">
          <p className="text-xs leading-relaxed text-gray-400">
            填寫這次的感受，複製指令後貼到 ChatGPT，再將文章貼回下方品飲筆記。這四欄只供整理指令，離開後不保留。
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(field => (
              <div key={field}>
                <label className={labelClass} htmlFor={field}>{field}</label>
                <textarea id={field} rows={2} className={inputClass}
                  value={draft[field] ?? ''}
                  onChange={event => {
                    setDraft({ ...draft, [field]: event.target.value });
                    setStatus('idle');
                  }}
                />
              </div>
            ))}
          </div>
          <p className="text-xs text-gray-400">
            指令含 {samples.length} 篇過往評語，僅供文風參考。酒記不會自動傳送資料。
          </p>
          <div className="flex flex-wrap gap-2 text-sm">
            <button type="button" disabled={!prompt} onClick={copyPrompt}
              className="rounded-lg bg-amber-500 px-3 py-2 font-semibold text-gray-900 hover:bg-amber-400 disabled:opacity-50">
              整理並複製指令
            </button>
            <a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer"
              className="rounded-lg border border-gray-600 px-3 py-2 text-gray-200 hover:bg-gray-700">
              開啟 ChatGPT
            </a>
          </div>
          <div role="status" className="text-sm text-amber-300">
            {status === 'copied' && '已複製，請貼到 ChatGPT。'}
            {status === 'manual' && '無法自動複製，請點選下方指令並手動複製。'}
          </div>
          {prompt && (
            <details open={status === 'manual'}>
              <summary className="cursor-pointer text-sm text-gray-300">預覽撰寫指令</summary>
              <textarea readOnly aria-label="撰寫指令" rows={7} className={inputClass}
                value={prompt} onFocus={event => event.target.select()} />
            </details>
          )}
        </div>
      </details>
      <div>
        <label htmlFor="description" className={labelClass}>品飲筆記</label>
        <textarea id="description" name="description" value={value} onChange={onChange}
          placeholder="直接撰寫，或貼上 ChatGPT 的文章再編輯…" rows={5} className={inputClass} />
        <p className={`text-right text-xs ${count > 350 ? 'text-amber-400' : 'text-gray-400'}`}>
          {count > 350 && '超過建議字數 · '}{count} / 350 字
        </p>
      </div>
    </div>
  );
}
