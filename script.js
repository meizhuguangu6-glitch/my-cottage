
document.addEventListener("DOMContentLoaded", () => {

  const $ = id => document.getElementById(id);

  // データ保存
  const load = key => JSON.parse(localStorage.getItem(key) || "[]");
  const save = (key, data) =>
    localStorage.setItem(key, JSON.stringify(data));

  const escapeHTML = value => String(value).replace(
    /[&<>"']/g,
    c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    })[c]
  );

  const today = new Date().toLocaleDateString("sv-SE");

  $("today").textContent = today;
  $("diaryDate").value = today;
  $("scheduleDate").value = today;
  $("moneyDate").value = today;

  // 日記
  function renderDiary() {
    const data = load("cottageDiary");

    $("diaryList").innerHTML = data
      .slice().reverse().map((item, i) => `
        <div class="record-card">
          <small>${escapeHTML(item.date)}</small>
          <p>${escapeHTML(item.text).replace(/\n/g, "<br>")}</p>
          <button data-delete="diary" data-index="${data.length - 1 - i}">
            削除
          </button>
        </div>
      `).join("");
  }

  $("saveDiary").addEventListener("click", () => {
    const text = $("diaryText").value.trim();
    if (!text) return alert("日記を書いてね。");

    const data = load("cottageDiary");
    data.push({
      date: $("diaryDate").value,
      text
    });

    save("cottageDiary", data);
    $("diaryText").value = "";
    renderDiary();
    alert("日記を保存したよ！");
  });

  // スケジュール
  function renderSchedule() {
    const data = load("cottageSchedule");
    const selected = $("scheduleDate").value;

    const items = data
      .filter(item => item.date === selected)
      .sort((a, b) => a.time.localeCompare(b.time));

    $("scheduleList").innerHTML = `
      <div class="timeline">
        ${items.map(item => `
          <div class="timeline-item">
            <div class="timeline-time">${escapeHTML(item.time)}</div>
            <div class="timeline-dot"></div>
            <div class="timeline-content">
              <strong>${escapeHTML(item.title)}</strong>
              <button data-edit-schedule="${item.id}">編集</button>
              <button data-delete="schedule" data-id="${item.id}">削除</button>
            </div>
          </div>
        `).join("")}
      </div>
      ${items.length === 0 ? "<p>今日はまだ予定がありません。</p>" : ""}
    `;
  }

  $("scheduleDate").addEventListener("change", renderSchedule);

  $("addSchedule").addEventListener("click", () => {
    const time = $("scheduleTime").value;
    const title = $("scheduleTitle").value.trim();
    const date = $("scheduleDate").value;

    if (!time || !title || !date) {
      return alert("日付・時間・予定を入力してね！");
    }

    const data = load("cottageSchedule");
    data.push({
      id: Date.now(),
      date,
      time,
      title
    });

    save("cottageSchedule", data);
    $("scheduleTitle").value = "";
    $("scheduleTime").value = "";
    renderSchedule();
    alert("予定を追加したよ！");
  });

  // 健康記録
  function renderHealth() {
    const data = load("cottageHealth");

    $("healthList").innerHTML = data.slice().reverse().map(item => `
      <div class="record-card">
        <strong>${escapeHTML(item.date)}</strong>
        <p>睡眠：${escapeHTML(item.sleep)}時間</p>
        <p>体調：${escapeHTML(item.condition)}</p>
        <p>気分：${escapeHTML(item.mood)}</p>
      </div>
    `).join("");
  }

  $("saveHealth").addEventListener("click", () => {
    const sleep = $("sleepHours").value;

    if (sleep === "" || Number(sleep) < 0 || Number(sleep) > 24) {
      return alert("睡眠時間を入力してね。");
    }

    const data = load("cottageHealth");
    data.push({
      date: today,
      sleep,
      condition: $("condition").value,
      mood: $("mood").value
    });

    save("cottageHealth", data);
    renderHealth();
    alert("健康記録を保存したよ！");
  });

  // 家計簿
  function renderMoney() {
    const data = load("cottageMoney");

    const income = data
      .filter(x => x.type === "収入")
      .reduce((sum, x) => sum + Number(x.amount), 0);

    const expense = data
      .filter(x => x.type === "支出")
      .reduce((sum, x) => sum + Number(x.amount), 0);

    $("moneySummary").innerHTML = `
      <p>収入：¥${income.toLocaleString("ja-JP")}</p>
      <p>支出：¥${expense.toLocaleString("ja-JP")}</p>
      <p>差額：¥${(income - expense).toLocaleString("ja-JP")}</p>
    `;

    $("moneyList").innerHTML = data.slice().reverse().map(item => `
      <div class="record-card">
        <small>${escapeHTML(item.date)} / ${escapeHTML(item.category)}</small>
        <p>${escapeHTML(item.name)}</p>
        <strong>${escapeHTML(item.type)}：¥${Number(item.amount).toLocaleString("ja-JP")}</strong>
        <button data-delete="money" data-id="${item.id}">削除</button>
      </div>
    `).join("");
  }

  $("addMoney").addEventListener("click", () => {
    const name = $("moneyName").value.trim();
    const amount = Number($("moneyAmount").value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
      return alert("内容と金額を正しく入力してね。");
    }

    const data = load("cottageMoney");
    data.push({
      id: Date.now(),
      date: $("moneyDate").value,
      type: $("moneyType").value,
      name,
      amount,
      category: $("moneyCategory").value
    });

    save("cottageMoney", data);
    $("moneyName").value = "";
    $("moneyAmount").value = "";
    renderMoney();
  });

  // スケジュールの編集
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-edit-schedule]");
    if (!button) return;

    const id = Number(button.dataset.editSchedule);
    const data = load("cottageSchedule");
    const item = data.find(item => item.id === id);

    if (!item) return;

    const newTitle = prompt("予定の名前を変更してね", item.title);
    if (newTitle === null || !newTitle.trim()) return;

    const newTime = prompt("時間を変更してね（例：15:30）", item.time);
    if (newTime === null || !newTime.trim()) return;

    item.title = newTitle.trim();
    item.time = newTime.trim();

    save("cottageSchedule", data);
    renderSchedule();
  });

  // 記録の削除
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-delete]");
    if (!button) return;

    if (!confirm("この記録を削除する？")) return;

    const type = button.dataset.delete;
    const key = {
      diary: "cottageDiary",
      schedule: "cottageSchedule",
      money: "cottageMoney"
    }[type];

    let data = load(key);

    if (type === "diary") {
      data.splice(Number(button.dataset.index), 1);
    } else {
      data = data.filter(item =>
        item.id !== Number(button.dataset.id)
      );
    }

    save(key, data);
    renderAll();
  });

  // 全画面の再表示
  function renderAll() {
    renderDiary();
    renderSchedule();
    renderHealth();
    renderMoney();
  }


  // =========================
  // MY CHARACTER CREATOR
  // =========================
// =========================
  // MY CHARACTER CREATOR
  // =========================

  const defaultCharacter = {
    name: "",
    appearanceType: "girl",
    skin: "#f7d9c5",
    body: "standard",
    hairStyle: "long",
    hairColor: "#50372e",
    bangs: "straight",
    eyes: "round",
    eyeColor: "#49302a",
    expression: "smile",
    clothes: "dress",
    clothesColor: "#803e50",
    shoes: "boots",
    accessory: "none",
    headAccessory: "none",
    other: "none"
  };

  let character = {
    ...defaultCharacter,
    ...JSON.parse(localStorage.getItem("cottageCharacter") || "{}")
  };
 
const characterParts = {
  base: {
    skin: [
      { name: "色白", color: "#f7d9c5" },
      { name: "ピンク肌", color: "#f2c5b5" },
      { name: "ナチュラル", color: "#e9b995" },
      { name: "健康的", color: "#d99c76" },
      { name: "小麦色", color: "#bd825f" },
      { name: "褐色", color: "#925d48" }
    ],
    body: [
      { name: "スタンダード", value: "standard" },
      { name: "ふんわり", value: "soft" }
    ]
  },

  hair: {
    style: [
      { name: "ショート", value: "short" },
      { name: "ボブ", value: "bob" },
      { name: "ミディアム", value: "medium" },
      { name: "ロング", value: "long" },
      { name: "ツイン", value: "twin" },
      { name: "ポニーテール", value: "ponytail" },
      { name: "お団子", value: "bun" },
      { name: "三つ編み", value: "braid" }
    ],
    color: [
      { name: "ブラック", color: "#30232c" },
      { name: "アッシュブラック", color: "#49434b" },
      { name: "ダークブラウン", color: "#50372e" },
      { name: "ブラウン", color: "#79503b" },
      { name: "ミルクティー", color: "#b99575" },
      { name: "ブロンド", color: "#d9b46c" },
      { name: "シルバー", color: "#c4c3cb" },
      { name: "ホワイト", color: "#eee8e2" },
      { name: "ピンク", color: "#c77d91" },
      { name: "ラベンダー", color: "#a68bb9" },
      { name: "ブルー", color: "#6689a8" },
      { name: "レッド", color: "#984d58" }
    ],
    bangs: [
      { name: "ぱっつん", value: "straight" },
      { name: "横分け", value: "side" },
      { name: "センター分け", value: "center" },
      { name: "シースルー", value: "see-through" },
      { name: "かきあげ", value: "swept" }
    ]
  },

  face: {
    eyes: [
      { name: "まる目", value: "round" },
      { name: "たれ目", value: "soft" },
      { name: "つり目", value: "sharp" },
      { name: "切れ長", value: "narrow" },
      { name: "ぱっちり", value: "wide" }
    ],
    eyeColor: [
      { name: "ダークブラウン", color: "#49302a" },
      { name: "ブラウン", color: "#684331" },
      { name: "アンバー", color: "#b77a35" },
      { name: "レッド", color: "#a94d58" },
      { name: "ワインレッド", color: "#743747" },
      { name: "ピンク", color: "#cf829b" },
      { name: "ブルー", color: "#6689a8" },
      { name: "アクア", color: "#70aeb0" },
      { name: "グリーン", color: "#66866b" },
      { name: "パープル", color: "#8970a7" },
      { name: "グレー", color: "#858995" }
    ],
    expression: [
      { name: "にっこり", value: "smile" },
      { name: "おだやか", value: "calm" },
      { name: "きりっ", value: "cool" },
      { name: "照れ顔", value: "shy" },
      { name: "困り顔", value: "worried" },
      { name: "ウインク", value: "wink" }
    ]
  },

  clothes: {
    style: [
      { name: "ワンピース", value: "dress" },
      { name: "シャツ", value: "shirt" },
      { name: "セーラー", value: "sailor" },
      { name: "カーディガン", value: "cardigan" },
      { name: "ゴシック", value: "gothic" },
      { name: "和服", value: "kimono" },
      { name: "パーカー", value: "hoodie" },
      { name: "ジャケット", value: "jacket" }
    ],
    color: [
      { name: "ボルドー", color: "#803e50" },
      { name: "ローズ", color: "#b76c7d" },
      { name: "アイボリー", color: "#eee2ce" },
      { name: "ベージュ", color: "#cbb69b" },
      { name: "ブラウン", color: "#79503b" },
      { name: "ネイビー", color: "#39475d" },
      { name: "ブルーグレー", color: "#718493" },
      { name: "ブラック", color: "#383039" },
      { name: "グレー", color: "#99949a" },
      { name: "ラベンダー", color: "#aa91b8" },
      { name: "セージ", color: "#8a9b83" },
      { name: "ホワイト", color: "#f5eee6" }
    ],
    shoes: [
      { name: "ブーツ", value: "boots" },
      { name: "ローファー", value: "loafer" },
      { name: "パンプス", value: "pumps" },
      { name: "スニーカー", value: "sneakers" },
      { name: "サンダル", value: "sandals" }
    ]
  },

  accessories: {
    accessory: [
      { name: "なし", value: "none" },
      { name: "リボン", value: "ribbon" },
      { name: "ネックレス", value: "necklace" },
      { name: "チョーカー", value: "choker" },
      { name: "イヤリング", value: "earrings" },
      { name: "眼鏡", value: "glasses" },
      { name: "眼帯", value: "eyepatch" }
    ],
    headAccessory: [
      { name: "なし", value: "none" },
      { name: "ヘッドドレス", value: "headdress" },
      { name: "小さな帽子", value: "hat" },
      { name: "カチューシャ", value: "headband" },
      { name: "花飾り", value: "flower" },
      { name: "ヘアピン", value: "hairpin" },
      { name: "猫耳", value: "catears" }
    ]
  },

  other: {
    other: [
      { name: "なし", value: "none" },
      { name: "ほっぺの赤み", value: "blush" },
      { name: "そばかす", value: "freckles" }
    ]
  }
};


  // 選択肢を作る
  function createCharacterOptions(id, options, property, colorMode = false) {
    const container = $(id);
    if (!container) return;

    container.innerHTML = options.map(option => {
      const value = colorMode ? option.color : option.value;
      const selected = character[property] === value;

      return `
        <button type="button"
          class="${selected ? "selected" : ""}"
          data-character-property="${property}"
          data-character-value="${value}"
          ${colorMode ? `style="border-bottom:5px solid ${value}"` : ""}>
          ${option.name}
        </button>
      `;
    }).join("");
  }

  function renderCharacterOptions() {
    createCharacterOptions("skinOptions", characterParts.base.skin, "skin", true);
    createCharacterOptions("bodyOptions", characterParts.base.body, "body");

    createCharacterOptions("hairStyleOptions", characterParts.hair.style, "hairStyle");
    createCharacterOptions("hairColorOptions", characterParts.hair.color, "hairColor", true);
    createCharacterOptions("bangsOptions", characterParts.hair.bangs, "bangs");

    createCharacterOptions("eyeOptions", characterParts.face.eyes, "eyes");
    createCharacterOptions("eyeColorOptions", characterParts.face.eyeColor, "eyeColor", true);
    createCharacterOptions("expressionOptions", characterParts.face.expression, "expression");

    createCharacterOptions("clothesOptions", characterParts.clothes.style, "clothes");
    createCharacterOptions("clothesColorOptions", characterParts.clothes.color, "clothesColor", true);
    createCharacterOptions("shoesOptions", characterParts.clothes.shoes, "shoes");

    createCharacterOptions("accessoryOptions", characterParts.accessories.accessory, "accessory");
    createCharacterOptions("headAccessoryOptions", characterParts.accessories.headAccessory, "headAccessory");
    createCharacterOptions("otherOptions", characterParts.other.other, "other");
  }

  // ドット絵プレビュー


function renderCharacterPreview() {
  const preview = $("characterPreview");
  if (!preview) return;

  const c = character;

  // 髪型
 
  // 髪型
  let hair = "";

  if (c.hairStyle === "short") {
    hair = `
      <rect x="48" y="37" width="64" height="38" fill="${c.hairColor}"/>
      <rect x="42" y="49" width="12" height="40" fill="${c.hairColor}"/>
      <rect x="106" y="49" width="12" height="40" fill="${c.hairColor}"/>
      <rect x="48" y="32" width="12" height="8" fill="${c.hairColor}"/>
      <rect x="60" y="27" width="24" height="10" fill="${c.hairColor}"/>
      <rect x="84" y="32" width="20" height="8" fill="${c.hairColor}"/>
    `;

  } else if (c.hairStyle === "bob") {
    hair = `
      <rect x="42" y="38" width="76" height="55" fill="${c.hairColor}"/>
      <rect x="35" y="53" width="13" height="65" fill="${c.hairColor}"/>
      <rect x="112" y="53" width="13" height="65" fill="${c.hairColor}"/>
      <rect x="42" y="105" width="13" height="10" fill="${c.hairColor}"/>
      <rect x="105" y="105" width="13" height="10" fill="${c.hairColor}"/>
      <rect x="50" y="30" width="20" height="12" fill="${c.hairColor}"/>
      <rect x="70" y="25" width="25" height="12" fill="${c.hairColor}"/>
      <rect x="95" y="31" width="15" height="11" fill="${c.hairColor}"/>
    `;

  } else if (c.hairStyle === "medium") {
    hair = `
      <rect x="42" y="38" width="76" height="65" fill="${c.hairColor}"/>
      <rect x="35" y="53" width="13" height="82" fill="${c.hairColor}"/>
      <rect x="112" y="53" width="13" height="82" fill="${c.hairColor}"/>
      <rect x="30" y="90" width="8" height="35" fill="${c.hairColor}"/>
      <rect x="122" y="90" width="8" height="35" fill="${c.hairColor}"/>
      <rect x="50" y="30" width="18" height="12" fill="${c.hairColor}"/>
      <rect x="68" y="25" width="28" height="12" fill="${c.hairColor}"/>
      <rect x="96" y="32" width="14" height="10" fill="${c.hairColor}"/>
    `;

  } else if (c.hairStyle === "twin") {
    hair = `
      <rect x="48" y="37" width="64" height="40" fill="${c.hairColor}"/>
      <rect x="35" y="55" width="15" height="65" fill="${c.hairColor}"/>
      <rect x="110" y="55" width="15" height="65" fill="${c.hairColor}"/>
      <rect x="28" y="70" width="10" height="35" fill="${c.hairColor}"/>
      <rect x="122" y="70" width="10" height="35" fill="${c.hairColor}"/>
      <rect x="48" y="30" width="20" height="12" fill="${c.hairColor}"/>
      <rect x="68" y="25" width="28" height="12" fill="${c.hairColor}"/>
      <rect x="28" y="58" width="14" height="12" fill="#bd657d"/>
      <rect x="118" y="58" width="14" height="12" fill="#bd657d"/>
    `;

  } else if (c.hairStyle === "ponytail") {
    hair = `
      <rect x="48" y="37" width="64" height="48" fill="${c.hairColor}"/>
      <rect x="105" y="42" width="15" height="55" fill="${c.hairColor}"/>
      <rect x="115" y="68" width="13" height="52" fill="${c.hairColor}"/>
      <rect x="120" y="105" width="12" height="30" fill="${c.hairColor}"/>
      <rect x="42" y="52" width="12" height="35" fill="${c.hairColor}"/>
      <rect x="50" y="30" width="18" height="12" fill="${c.hairColor}"/>
      <rect x="68" y="25" width="28" height="12" fill="${c.hairColor}"/>
      <rect x="96" y="32" width="14" height="10" fill="${c.hairColor}"/>
      <rect x="104" y="48" width="10" height="7" fill="#bd657d"/>
    `;

  } else if (c.hairStyle === "bun") {
    hair = `
      <rect x="48" y="38" width="64" height="48" fill="${c.hairColor}"/>
      <rect x="42" y="52" width="12" height="45" fill="${c.hairColor}"/>
      <rect x="106" y="52" width="12" height="45" fill="${c.hairColor}"/>
      <rect x="65" y="19" width="30" height="20" fill="${c.hairColor}"/>
      <rect x="60" y="24" width="10" height="12" fill="${c.hairColor}"/>
      <rect x="90" y="24" width="10" height="12" fill="${c.hairColor}"/>
      <rect x="74" y="20" width="12" height="5" fill="#ffffff" opacity=".2"/>
    `;

  } else if (c.hairStyle === "braid") {
    hair = `
      <rect x="42" y="38" width="76" height="65" fill="${c.hairColor}"/>
      <rect x="35" y="53" width="13" height="90" fill="${c.hairColor}"/>
      <rect x="112" y="53" width="13" height="90" fill="${c.hairColor}"/>
      <rect x="38" y="90" width="8" height="12" fill="#ffffff" opacity=".2"/>
      <rect x="38" y="108" width="8" height="12" fill="#ffffff" opacity=".2"/>
      <rect x="114" y="90" width="8" height="12" fill="#ffffff" opacity=".2"/>
      <rect x="114" y="108" width="8" height="12" fill="#ffffff" opacity=".2"/>
      <rect x="50" y="30" width="18" height="12" fill="${c.hairColor}"/>
      <rect x="68" y="25" width="28" height="12" fill="${c.hairColor}"/>
      <rect x="96" y="32" width="14" height="10" fill="${c.hairColor}"/>
    `;

  } else {
    hair = `
      <rect x="42" y="38" width="76" height="65" fill="${c.hairColor}"/>
      <rect x="35" y="52" width="12" height="105" fill="${c.hairColor}"/>
      <rect x="113" y="52" width="12" height="105" fill="${c.hairColor}"/>
      <rect x="30" y="85" width="10" height="55" fill="${c.hairColor}"/>
      <rect x="120" y="85" width="10" height="55" fill="${c.hairColor}"/>
      <rect x="50" y="30" width="18" height="12" fill="${c.hairColor}"/>
      <rect x="68" y="25" width="30" height="12" fill="${c.hairColor}"/>
      <rect x="98" y="32" width="14" height="10" fill="${c.hairColor}"/>
    `;
  }

  // 前髪
 
  // 前髪
  let bangs = "";

  if (c.bangs === "straight") {
    bangs = `
      <rect x="48" y="48" width="64" height="10" fill="${c.hairColor}"/>
      <rect x="52" y="58" width="10" height="8" fill="${c.hairColor}"/>
      <rect x="70" y="58" width="10" height="6" fill="${c.hairColor}"/>
      <rect x="92" y="58" width="12" height="8" fill="${c.hairColor}"/>
    `;

  } else if (c.bangs === "center") {
    bangs = `
      <rect x="48" y="45" width="30" height="12" fill="${c.hairColor}"/>
      <rect x="82" y="45" width="30" height="12" fill="${c.hairColor}"/>
      <rect x="55" y="55" width="15" height="12" fill="${c.hairColor}"/>
      <rect x="90" y="55" width="15" height="12" fill="${c.hairColor}"/>
    `;

  } else if (c.bangs === "see-through") {
    bangs = `
      <rect x="48" y="46" width="64" height="7" fill="${c.hairColor}"/>
      <rect x="53" y="53" width="5" height="12" fill="${c.hairColor}"/>
      <rect x="65" y="53" width="5" height="9" fill="${c.hairColor}"/>
      <rect x="79" y="53" width="5" height="12" fill="${c.hairColor}"/>
      <rect x="94" y="53" width="5" height="9" fill="${c.hairColor}"/>
      <rect x="105" y="53" width="5" height="12" fill="${c.hairColor}"/>
    `;

  } else if (c.bangs === "swept") {
    bangs = `
      <rect x="48" y="44" width="64" height="9" fill="${c.hairColor}"/>
      <rect x="48" y="53" width="18" height="9" fill="${c.hairColor}"/>
      <rect x="66" y="62" width="18" height="8" fill="${c.hairColor}"/>
      <rect x="84" y="57" width="18" height="8" fill="${c.hairColor}"/>
      <rect x="102" y="50" width="10" height="8" fill="${c.hairColor}"/>
    `;

  } else {
    bangs = `
      <rect x="48" y="45" width="64" height="9" fill="${c.hairColor}"/>
      <rect x="48" y="54" width="20" height="9" fill="${c.hairColor}"/>
      <rect x="68" y="63" width="18" height="8" fill="${c.hairColor}"/>
      <rect x="86" y="54" width="18" height="9" fill="${c.hairColor}"/>
    `;
  }


  // 目
  const eyeColor = c.eyeColor || "#49302a";

  let eyes = "";

  if (c.eyes === "sharp") {
    eyes = `
      <rect x="57" y="79" width="18" height="4" fill="${eyeColor}"/>
      <rect x="85" y="79" width="18" height="4" fill="${eyeColor}"/>
      <rect x="60" y="83" width="12" height="7" fill="${eyeColor}"/>
      <rect x="88" y="83" width="12" height="7" fill="${eyeColor}"/>
      <rect x="63" y="84" width="4" height="4" fill="#ffffff"/>
      <rect x="91" y="84" width="4" height="4" fill="#ffffff"/>
    `;

  } else if (c.eyes === "narrow") {
    eyes = `
      <rect x="57" y="82" width="19" height="5" fill="${eyeColor}"/>
      <rect x="84" y="82" width="19" height="5" fill="${eyeColor}"/>
      <rect x="62" y="83" width="8" height="4" fill="#ffffff"/>
      <rect x="89" y="83" width="8" height="4" fill="#ffffff"/>
    `;

  } else if (c.eyes === "wide") {
    eyes = `
      <rect x="57" y="76" width="19" height="17" fill="#ffffff"/>
      <rect x="84" y="76" width="19" height="17" fill="#ffffff"/>
      <rect x="62" y="79" width="10" height="12" fill="${eyeColor}"/>
      <rect x="89" y="79" width="10" height="12" fill="${eyeColor}"/>
      <rect x="64" y="79" width="4" height="5" fill="#ffffff"/>
      <rect x="91" y="79" width="4" height="5" fill="#ffffff"/>
      <rect x="57" y="75" width="19" height="3" fill="#49302a"/>
      <rect x="84" y="75" width="19" height="3" fill="#49302a"/>
    `;

  } else if (c.eyes === "soft") {
    eyes = `
      <rect x="57" y="80" width="18" height="5" fill="${eyeColor}"/>
      <rect x="85" y="80" width="18" height="5" fill="${eyeColor}"/>
      <rect x="61" y="84" width="10" height="7" fill="${eyeColor}"/>
      <rect x="89" y="84" width="10" height="7" fill="${eyeColor}"/>
      <rect x="63" y="84" width="4" height="4" fill="#ffffff"/>
      <rect x="91" y="84" width="4" height="4" fill="#ffffff"/>
    `;

  } else {
    eyes = `
      <rect x="57" y="78" width="18" height="13" fill="#ffffff"/>
      <rect x="85" y="78" width="18" height="13" fill="#ffffff"/>
      <rect x="61" y="80" width="11" height="11" fill="${eyeColor}"/>
      <rect x="89" y="80" width="11" height="11" fill="${eyeColor}"/>
      <rect x="63" y="80" width="4" height="5" fill="#ffffff"/>
      <rect x="91" y="80" width="4" height="5" fill="#ffffff"/>
      <rect x="57" y="76" width="18" height="3" fill="#49302a"/>
      <rect x="85" y="76" width="18" height="3" fill="#49302a"/>
    `;
  }


  // 表情
  const mouth = c.expression === "smile"
    ? `<rect x="73" y="106" width="12" height="3" fill="#a45d65"/>
       <rect x="69" y="102" width="4" height="4" fill="#a45d65"/>
       <rect x="85" y="102" width="4" height="4" fill="#a45d65"/>`
    : c.expression === "cool"
    ? `<rect x="74" y="105" width="12" height="3" fill="#a45d65"/>`
    : `<rect x="75" y="104" width="10" height="3" fill="#a45d65"/>`;

  // 服
  let clothes = "";

  if (c.clothes === "shirt") {
    clothes = `
      <rect x="49" y="139" width="62" height="48" fill="${c.clothesColor}"/>
      <rect x="74" y="139" width="12" height="35" fill="#f7eadb"/>
      <rect x="69" y="139" width="22" height="8" fill="#fff5e9"/>
      <rect x="77" y="150" width="5" height="5" fill="#d4b57c"/>
      <rect x="77" y="162" width="5" height="5" fill="#d4b57c"/>
    `;

  } else if (c.clothes === "sailor") {
    clothes = `
      <rect x="49" y="139" width="62" height="48" fill="${c.clothesColor}"/>
      <path d="M56 139 L80 161 L104 139 L96 177 L64 177 Z" fill="#f3e5d5"/>
      <rect x="77" y="160" width="7" height="12" fill="#803e50"/>
    `;

  } else if (c.clothes === "cardigan") {
    clothes = `
      <rect x="49" y="139" width="62" height="48" fill="${c.clothesColor}"/>
      <rect x="74" y="139" width="12" height="48" fill="#f3e5d5"/>
      <rect x="69" y="139" width="5" height="48" fill="#ffffff" opacity=".2"/>
      <rect x="86" y="139" width="5" height="48" fill="#000000" opacity=".12"/>
      <rect x="77" y="151" width="5" height="5" fill="#d4b57c"/>
      <rect x="77" y="164" width="5" height="5" fill="#d4b57c"/>
    `;

  } else if (c.clothes === "gothic") {
    clothes = `
      <rect x="55" y="139" width="50" height="12" fill="${c.clothesColor}"/>
      <path d="M55 151 L105 151 L120 193 L40 193 Z" fill="${c.clothesColor}"/>
      <rect x="65" y="145" width="30" height="5" fill="#f3e5d5"/>
      <rect x="73" y="155" width="14" height="8" fill="#f3e5d5"/>
      <rect x="75" y="166" width="10" height="8" fill="#803e50"/>
      <rect x="53" y="181" width="54" height="5" fill="#f3e5d5"/>
      <rect x="77" y="176" width="6" height="6" fill="#d4b57c"/>
    `;

  } else if (c.clothes === "kimono") {
    clothes = `
      <rect x="49" y="139" width="62" height="48" fill="${c.clothesColor}"/>
      <path d="M49 139 L80 158 L67 187 L49 187 Z" fill="#f3e5d5"/>
      <path d="M111 139 L80 158 L93 187 L111 187 Z" fill="${c.clothesColor}"/>
      <path d="M49 139 L80 158 L111 139" fill="none" stroke="#d4b57c" stroke-width="3"/>
      <rect x="49" y="169" width="62" height="9" fill="#803e50"/>
      <rect x="75" y="169" width="10" height="9" fill="#d4b57c"/>
    `;

  } else if (c.clothes === "hoodie") {
    clothes = `
      <rect x="49" y="139" width="62" height="48" fill="${c.clothesColor}"/>
      <rect x="65" y="128" width="30" height="17" fill="${c.clothesColor}"/>
      <rect x="72" y="130" width="16" height="8" fill="#000000" opacity=".12"/>
      <rect x="59" y="169" width="42" height="12" fill="#000000" opacity=".12"/>
      <rect x="77" y="139" width="6" height="28" fill="#f3e5d5"/>
    `;

  } else if (c.clothes === "jacket") {
    clothes = `
      <rect x="49" y="139" width="62" height="48" fill="${c.clothesColor}"/>
      <rect x="74" y="139" width="12" height="48" fill="#f3e5d5"/>
      <path d="M49 139 L74 139 L70 153 L55 160 Z" fill="#000000" opacity=".15"/>
      <path d="M111 139 L86 139 L90 153 L105 160 Z" fill="#000000" opacity=".15"/>
      <rect x="77" y="151" width="5" height="5" fill="#d4b57c"/>
      <rect x="77" y="164" width="5" height="5" fill="#d4b57c"/>
    `;

  } else {
    clothes = `
      <rect x="55" y="139" width="50" height="12" fill="${c.clothesColor}"/>
      <path d="M55 151 L105 151 L120 193 L40 193 Z" fill="${c.clothesColor}"/>
      <rect x="67" y="155" width="26" height="5" fill="#f0d8d1"/>
      <rect x="75" y="165" width="10" height="5" fill="#f0d8d1"/>
      <rect x="53" y="181" width="54" height="4" fill="#f0d8d1"/>
    `;
  }
    // 靴
  const shoes = c.shoes === "loafer"
    ? `
      <rect x="51" y="208" width="23" height="9" fill="#49343a"/>
      <rect x="87" y="208" width="23" height="9" fill="#49343a"/>
      <rect x="55" y="207" width="14" height="3" fill="#b48a65"/>
      <rect x="91" y="207" width="14" height="3" fill="#b48a65"/>
    `
    : `
      <rect x="49" y="197" width="25" height="20" fill="#49343a"/>
      <rect x="87" y="197" width="25" height="20" fill="#49343a"/>
      <rect x="48" y="212" width="28" height="5" fill="#b48a65"/>
      <rect x="86" y="212" width="28" height="5" fill="#b48a65"/>
    `;

  // 頭のアクセサリー
  const headAccessory =
    c.headAccessory === "hat"
      ? `<rect x="48" y="25" width="64" height="12" fill="#803e50"/>
         <rect x="40" y="36" width="80" height="6" fill="#803e50"/>
         <rect x="74" y="26" width="12" height="8" fill="#d8b77b"/>`
    : c.headAccessory === "headdress"
      ? `<rect x="48" y="32" width="64" height="8" fill="#f3e5d5"/>
         <rect x="65" y="23" width="12" height="10" fill="#803e50"/>
         <rect x="83" y="23" width="12" height="10" fill="#803e50"/>`
      : "";

  // 小物
  const accessory =
    c.accessory === "ribbon"
      ? `<rect x="105" y="48" width="12" height="10" fill="#bd657d"/>
         <rect x="117" y="43" width="9" height="9" fill="#bd657d"/>
         <rect x="117" y="55" width="9" height="9" fill="#bd657d"/>`
    : c.accessory === "necklace"
      ? `<rect x="70" y="137" width="20" height="5" fill="#d5b46e"/>
         <rect x="77" y="142" width="7" height="8" fill="#d5b46e"/>`
      : "";

  // 頬・そばかす
  const other =
    c.other === "blush"
      ? `<rect x="48" y="98" width="12" height="5" fill="#e99a9a"/>
         <rect x="100" y="98" width="12" height="5" fill="#e99a9a"/>`
    : c.other === "freckles"
      ? `<rect x="53" y="99" width="3" height="3" fill="#9b6552"/>
         <rect x="60" y="102" width="3" height="3" fill="#9b6552"/>
         <rect x="98" y="99" width="3" height="3" fill="#9b6552"/>
         <rect x="105" y="102" width="3" height="3" fill="#9b6552"/>`
      : "";

  preview.innerHTML = `
    <div class="pixel-character">
      <svg viewBox="0 0 160 230"
        width="220" height="320"
        xmlns="http://www.w3.org/2000/svg"
        shape-rendering="crispEdges">

        <!-- 髪の後ろ -->
        ${hair}
<!-- 首と身体 -->
        <rect x="70" y="120" width="20" height="25" fill="${c.skin}"/>

        ${c.appearanceType === "boy"
          ? `<rect x="50" y="135" width="60" height="55" fill="${c.skin}"/>`
          : c.appearanceType === "androgynous"
          ? `<rect x="53" y="135" width="54" height="55" fill="${c.skin}"/>`
          : `<rect x="55" y="135" width="50" height="55" fill="${c.skin}"/>`
        }

        <!-- 腕 -->
        <rect x="43" y="145" width="12" height="37" fill="${c.skin}"/>
        <rect x="105" y="145" width="12" height="37" fill="${c.skin}"/>
        <rect x="43" y="177" width="12" height="9" fill="${c.skin}"/>
        <rect x="105" y="177" width="12" height="9" fill="${c.skin}"/>

        <!-- 服 -->
        ${clothes}

        <!-- 足 -->
        ${c.appearanceType === "boy"
          ? `
            <rect x="59" y="187" width="18" height="20" fill="${c.skin}"/>
            <rect x="83" y="187" width="18" height="20" fill="${c.skin}"/>
          `
          : `
            <rect x="61" y="187" width="15" height="20" fill="${c.skin}"/>
            <rect x="84" y="187" width="15" height="20" fill="${c.skin}"/>
          `
        }

        <!-- 靴 -->
        ${shoes}

        <!-- 顔 -->
        <rect x="48" y="53" width="64" height="68" fill="${c.skin}"/>
        <rect x="42" y="70" width="6" height="24" fill="${c.skin}"/>
        <rect x="112" y="70" width="6" height="24" fill="${c.skin}"/>

        <!-- 髪の前 -->
        ${bangs}

        <!-- 顔のパーツ -->
        ${eyes}
        ${mouth}
        ${other}

        <!-- 髪のハイライト -->
        <rect x="50" y="38" width="5" height="18" fill="#ffffff" opacity=".25"/>
        <rect x="62" y="33" width="5" height="10" fill="#ffffff" opacity=".2"/>
        <rect x="104" y="54" width="4" height="18" fill="#ffffff" opacity=".18"/>

        <!-- 服の細部 -->
        <rect x="60" y="145" width="4" height="34" fill="#ffffff" opacity=".15"/>
        <rect x="96" y="145" width="4" height="34" fill="#000000" opacity=".1"/>

        <!-- 頭の装飾 -->
        ${headAccessory}
        ${accessory}

        <!-- 仕上げの小さなハイライト -->
        <rect x="65" y="75" width="4" height="4" fill="#ffffff"/>
        <rect x="100" y="75" width="4" height="4" fill="#ffffff"/>

      </svg>

      <p class="character-display-name">
        ${escapeHTML($("characterName").value || c.name || "YOUR CHARACTER")}
      </p>
    </div>
  `;
}


   // パーツを選択したとき
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-character-property]");
    if (!button) return;

    const property = button.dataset.characterProperty;
    character[property] = button.dataset.characterValue;

    renderCharacterOptions();
    renderCharacterPreview();
  });

  // タブ切り替え
  document.querySelectorAll(".character-tab").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".character-tab").forEach(tab =>
        tab.classList.remove("active")
      );

      document.querySelectorAll(".character-part").forEach(part =>
        part.hidden = true
      );

      button.classList.add("active");
      const part = $("part-" + button.dataset.part);
      if (part) part.hidden = false;
    });
  });

  // 名前の表示
  $("characterName").addEventListener("input", () => {
    renderCharacterPreview();
  });

  // ランダム作成
  $("randomCharacter").addEventListener("click", () => {
    Object.entries(characterParts).forEach(([group, categories]) => {
      Object.entries(categories).forEach(([category, options]) => {
        const propertyMap = {
          skin: "skin", body: "body",
          style: group === "hair" ? "hairStyle" : "clothes",
          color: group === "hair" ? "hairColor" :
                 group === "face" ? "eyeColor" : "clothesColor",
          bangs: "bangs", eyes: "eyes",
          eyeColor: "eyeColor", expression: "expression",
          shoes: "shoes", accessory: "accessory",
          headAccessory: "headAccessory", other: "other"
        };

        const property = propertyMap[category];
        if (!property) return;

        const option = options[Math.floor(Math.random() * options.length)];
        character[property] = option.color || option.value;
      });
    });

    renderCharacterOptions();
    renderCharacterPreview();
  });

  // リセット
  $("resetCharacter").addEventListener("click", () => {
    character = { ...defaultCharacter };
    $("characterName").value = "";
    renderCharacterOptions();
    renderCharacterPreview();
  });

  // 保存
  $("saveCharacter").addEventListener("click", () => {
    character.name = $("characterName").value.trim();
    localStorage.setItem("cottageCharacter", JSON.stringify(character));
    renderCharacterPreview();
    alert("キャラクターを保存したよ！");
  });

  // 保存済みデータを読み込む

// 見た目タイプの初期設定
character.appearanceType = character.appearanceType || "girl";

// 見た目タイプのボタン切り替え
document.querySelectorAll("[data-appearance]").forEach(button => {
  button.addEventListener("click", () => {
    character.appearanceType = button.dataset.appearance;

    document.querySelectorAll("[data-appearance]").forEach(item => {
      item.classList.toggle("selected", item === button);
    });

    renderCharacterPreview();
  });
});

// 現在選択されているボタンを表示
document.querySelectorAll("[data-appearance]").forEach(button => {
  button.classList.toggle(
    "selected",
    button.dataset.appearance === character.appearanceType
  );
});

  $("characterName").value = character.name || "";
  renderCharacterOptions();
  renderCharacterPreview();


  // ページ切り替え
  document.querySelectorAll("[data-page]").forEach(button => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".page").forEach(page =>
        page.classList.remove("active")
      );

      document.querySelectorAll("[data-page]").forEach(item =>
        item.classList.remove("active")
      );

      const page = $(button.dataset.page);
      if (page) page.classList.add("active");

      button.classList.add("active");
      renderAll();
    });
  });


renderAll();


// 初回起動チュートリアル
const tutorialDone = localStorage.getItem("cottageTutorialDone");
const tutorialScreen = document.getElementById("tutorialScreen");

// 初回だけ歓迎画面を表示
if (!tutorialDone && tutorialScreen) {
  tutorialScreen.hidden = false;
  document.getElementById("tutorialStep1").hidden = false;
  document.getElementById("tutorialStep3").hidden = true;
}

// STEP 1 → STEP 2（キャラクター作成）
document.getElementById("startTutorial")?.addEventListener("click", () => {
  const step1 = document.getElementById("tutorialStep1");

  step1.classList.add("fade-out");

  setTimeout(() => {
    step1.hidden = true;
    step1.classList.remove("fade-out");

    // チュートリアル画面をいったん完全に隠す
    tutorialScreen.hidden = true;

    document.querySelectorAll(".page").forEach(page => {
      page.classList.remove("active");
    });

    document.getElementById("character").classList.add("active");
  }, 700);
});

// STEP 2 → STEP 3
function finishCharacterTutorial() {
  document.getElementById("character").classList.remove("active");

  tutorialScreen.hidden = false;
  tutorialScreen.classList.remove("tutorial-fade-out");

  document.getElementById("tutorialStep1").hidden = true;
  document.getElementById("tutorialStep3").hidden = false;
  document.getElementById("tutorialStep3").classList.add("fade-in");

  setTimeout(() => {
    document.getElementById("tutorialStep3").classList.remove("fade-in");
  }, 700);
}

// キャラクター保存ボタン
$("saveCharacter").addEventListener("click", () => {
  if (!tutorialDone && tutorialScreen && tutorialScreen.hidden) {
    finishCharacterTutorial();
  }
});
// STEP 3 → HOME
document.getElementById("enterHome")?.addEventListener("click", () => {
  tutorialScreen.classList.add("tutorial-fade-out");

  setTimeout(() => {
    tutorialScreen.hidden = true;
    tutorialScreen.classList.remove("tutorial-fade-out");

    document.querySelectorAll(".page").forEach(page => {
      page.classList.remove("active");
    });

    document.getElementById("home").classList.add("active");

    document.querySelectorAll(".menu-item").forEach(button => {
      button.classList.toggle("active", button.dataset.page === "home");
    });

    localStorage.setItem("cottageTutorialDone", "true");
  }, 700);
});


});






