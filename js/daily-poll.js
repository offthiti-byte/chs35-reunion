/**
 * คำถามประจำวันแบบโหวต: แตะตัวเลือกเพื่อโหวต แล้วเห็นผลทันที ส่วนข้อความที่พิมพ์เองเป็นคอมเมนต์
 * ไม่ต้องแก้ฐานข้อมูล: 1 เสียง = คำตอบใน stories ที่ข้อความตรงกับตัวเลือก นับคนละ 1 เสียงจากอันล่าสุด
 */
export function countVotes(answers, choices, meId) {
  const byPerson = new Map();
  // ใหม่อยู่บนสุดของรายการ จึงเก็บอันแรกที่เจอของแต่ละคน
  for (const a of answers) if (choices.includes(a.body) && !byPerson.has(a.authorId)) byPerson.set(a.authorId, a);
  const votes = [...byPerson.values()];
  return {
    total: votes.length,
    mine: byPerson.get(meId)?.body || '',
    rows: choices.map((text) => {
      const who = votes.filter((v) => v.body === text);
      return { text, n: who.length, pct: votes.length ? Math.round((who.length / votes.length) * 100) : 0, who };
    }),
    comments: answers.filter((a) => !choices.includes(a.body))
  };
}

/** ก่อนโหวตเห็นแค่ตัวเลือก โหวตแล้วแถบผลจึงขึ้น แตะตัวเลือกอื่นเพื่อเปลี่ยนใจได้ */
export const renderChoices = (tally, esc) => `
      <div class="dq-list" role="group" aria-label="ตัวเลือกคำตอบ" style="display:grid;gap:8px;">
        ${tally.rows
          .map(
            (r) => `<button type="button" class="dq ${tally.mine === r.text ? 'on' : ''}" data-quick-answer="${esc(r.text)}" data-icons="off" aria-pressed="${tally.mine === r.text}" style="position:relative;overflow:hidden;display:flex;align-items:center;gap:10px;width:100%;min-height:50px;padding:8px 14px;border-radius:16px;font:inherit;text-align:left;cursor:pointer;">
              ${tally.mine ? `<span class="dq-bar" aria-hidden="true" style="position:absolute;inset:0 auto 0 0;width:${r.pct}%;"></span>` : ''}
              <span style="position:relative;flex:1;min-width:0;overflow-wrap:anywhere;">${esc(r.text)}</span>
              ${tally.mine ? `<strong style="position:relative;">${r.pct}%</strong>` : ''}
            </button>`
          )
          .join('')}
      </div>
      <p style="margin:8px 0 0;font-size:0.9rem;color:var(--ink-muted);">${
        tally.mine ? `โหวตแล้ว ${tally.total} คน แตะข้ออื่นเพื่อเปลี่ยนใจได้` : tally.total ? `มีเพื่อนโหวตแล้ว ${tally.total} คน แตะเพื่อโหวตและดูผล` : 'แตะเพื่อโหวตเป็นคนแรก'
      }</p>`;
