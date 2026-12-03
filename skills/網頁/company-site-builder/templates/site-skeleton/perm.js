'use strict';
/* =========================================================
   資料權限：誰可以新增、修改、刪除、看到哪一份資料（伺服器檢查）
   網頁上藏起來的按鈕只是方便；真正的限制在這裡，用瀏覽器開發工具直接寫資料也會被擋下來。
   - check(u, path, op, data)：回傳 '' ＝可以；其他文字＝不行的原因（會直接顯示給使用者，要寫成一般人看得懂的話）
   - canSee(u, path, data)：true＝這份資料可以傳給這個人
   新增一種資料：在 RULES 加一個集合；只給某些人看的，在 SEE 加一個集合
   網頁端有對應的判斷時（例如藏按鈕），註明「改一邊要改另一邊」
   ========================================================= */
module.exports = function makePerms({getDoc, memberList}) {
  const members = () => memberList().filter(m => m && m.id && m.active !== false);
  const byId = id => members().find(m => m.id === id) || null;
  /* 權限等級：照公司資料卡改。數字越大權限越高 */
  const LEVEL = {staff:1, lead:2, manager:3};
  const levelOf = m => (m && LEVEL[m.role]) || 1;
  const own = (u, prev, data) => (prev ? prev.by === u.mid : !data || !data.by || data.by === u.mid);

  /* 每個集合一個檢查函式：u 是登入的人（含 admin），prev 是原本的內容（新增時是 null），op 是 set／update／delete */
  const RULES = {
    /* 範例：公告。主管以上可以發；只能改、刪自己發的；管理者都可以 */
    news(u, prev, op, data) {
      if (u.admin) return '';
      if (levelOf(byId(u.mid)) < LEVEL.lead) return '只有主管以上可以發公告';
      if (prev && prev.by !== u.mid) return '只能修改自己發的公告';
      if (op !== 'delete' && data && 'by' in data && data.by !== u.mid) return '只能用自己的名義發公告';
      return '';
    },
    /* 個人設定：只能寫自己的（路徑 prefs/<成員代號>） */
    prefs(u, prev, op, data, id) { return id === u.mid ? '' : '只能修改自己的設定'; },
  };
  /* 只給某些人看的集合：沒列在這裡的，登入的人都看得到 */
  const SEE = {
    prefs:(u, data, id) => id === u.mid,
  };

  function check(u, path, op, data) {
    const [col, id] = path.split('/');
    const rule = RULES[col];
    if (!rule) return u.admin ? '' : '這種資料只有管理者可以修改';   // 沒寫規則的一律只有管理者
    return rule(u, getDoc(path), op, data, id) || '';
  }
  function canSee(u, path, data) {
    const [col, id] = path.split('/');
    return SEE[col] ? !!SEE[col](u, data, id) : true;
  }
  return {check, canSee, LEVEL, levelOf, own};
};
