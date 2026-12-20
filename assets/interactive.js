// Shared interactive specimen engine for all four Diana design-language prototypes.
(function () {
  "use strict";

  const DATA = window.DIANA_DATA;
  const COPY = window.DIANA_COPY || {};
  const GRAFT_SET = new Set(DATA.graftedPunct);

  // Curated typographic rationale for the 10 signature anatomy glyphs.
  const ANATOMY_NOTES = {
    "0": {
      title: "Slashed Zero",
      tag: "zero = 'slashed'",
      donor: "425 Regular",
      note: "A crisp diagonal slash separates 0 from O and o at peripheral speed without shrinking the counter into an illegible dot.",
    },
    "3": {
      title: "Flat-Top Serifless Three",
      tag: "three = 'flat-top-serifless'",
      donor: "425 Regular",
      note: "Geometric flat upper bar eliminates confusion with 8 and B in hex dumps, diffs, and dense stack traces.",
    },
    "J": {
      title: "Serifed Capital J",
      tag: "capital-j = 'serifed'",
      donor: "425 Regular",
      note: "Top crossbar anchors the narrow 550-unit cell so J never collapses into a floating hook next to I or 1.",
    },
    "f": {
      title: "Flat-Hook Serifed f",
      tag: "f = 'flat-hook-serifed'",
      donor: "425 Regular",
      note: "Horizontal terminal and baseline foot give f unmistakable horizontal rhythm without intruding into neighboring cells.",
    },
    "l": {
      title: "Serifed Lowercase l",
      tag: "l = 'serifed'",
      donor: "425 Regular",
      note: "Full top flag and symmetrical base serif enforce total visual separation across 1, l, I, and | at any size.",
    },
    "&": {
      title: "Closed Ampersand (Grafted)",
      tag: "ampersand = 'closed' + 600 donor",
      donor: "600 SemiBold Graft",
      note: "Traditional closed loop harvested from the 600 SemiBold donor so &&, &mut, and bitwise masks carry real weight.",
    },
    "%": {
      title: "Rings Continuous Slash",
      tag: "percent = 'rings-continuous-slash'",
      donor: "425 Regular",
      note: "Clean circular counters paired with a continuous diagonal bar keep printf verbs (%d, %v, %#x) razor-clear.",
    },
    "{": {
      title: "Curly Flat-Boundary Brace (Grafted)",
      tag: "brace = 'curly-flat-boundary' + 600 donor",
      donor: "600 SemiBold Graft",
      note: "Flat outer boundaries maximize contrast against parentheses () and brackets [], boosted from 425 to 600 weight.",
    },
    ";": {
      title: "Grafted Semicolon",
      tag: "fontTools DecomposingRecordingPen",
      donor: "600 SemiBold Graft",
      note: "Transplanted via pure fontTools without post-hinting bytecode corruption: 50% more opaque core pixels at 20 px.",
    },
    "^": {
      title: "The Rescued High Caret",
      tag: "y = 457..750 UPM + 600 donor",
      donor: "600 SemiBold Graft",
      note: "Explicitly spared from the lowered-caret fad. Sits proudly at cap height (457..750 UPM) where exponents and XOR belong.",
    },
  };

  // Code presets for the live specimen playground (zero ligatures enforced).
  const CODE_PRESETS = {
    go: {
      label: "Go",
      code: [
        "package diana",
        "",
        "// Weight 425 body, Weight 600 grafted operators, zero ligatures.",
        "func VerifyStem(width, alpha int) (bool, error) {",
        "    if width != 550 || alpha < 255 {",
        "        return false, fmt.Errorf(\"soft stem: w=%d a=%d/255\", width, alpha)",
        "    }",
        "    mask := (1 << 8) - 1  // 0xFF solid grayscale core; ^ stays high!",
        "    return (alpha & mask) == 0xFF && width >= 550, nil",
        "}",
      ].join("\n"),
    },
    rust: {
      label: "Rust",
      code: [
        "/// Pragmata-inspired geometry without bytecode decay.",
        "pub fn graft_operators(glyphs: &mut [Glyph]) -> Result<usize, Error> {",
        "    let mut patched = 0usize;",
        "    for g in glyphs.iter_mut().filter(|g| g.is_ascii_punct()) {",
        "        if g.weight <= 425 && g.caret_y >= 457 {",
        "            g.transplant_from(Donor::SemiBold600)?;",
        "            patched += 1; // 24 / 24 ASCII operators upgraded",
        "        }",
        "    }",
        "    Ok(patched) // -> never merged into a fake arrow",
        "}",
      ].join("\n"),
    },
    cpp: {
      label: "C++23",
      code: [
        "template <typename T>",
        "constexpr bool is_distinct(T zero, T big_o, T ell, T one) noexcept {",
        "    // 0O 1lI| 38B {}[]() :: -> != <= >= && || ^= ~0u",
        "    const auto delta = (zero != big_o) && (ell != one);",
        "    return delta ? ((0x3F0 & ~0x0A) ^ 0x15) >= 0 : false;",
        "}",
      ].join("\n"),
    },
    shell: {
      label: "Terminal + NF",
      code: [
        "\uF303 philwo \uE0B0 \uF07B ~/src/fonts \uE0B0 \uE0A0 main \uF00C \uE0B0",
        "$ fc-query -f '%{family} | spacing=%{spacing} | hint=%{fonthashint}\\n' Diana-Regular.ttf",
        "Diana | spacing=100 (FC_MONO) | hint=False (hintslight autofit)",
        "",
        "\uF17C kernel 6.18  \uE627 go 1.24  \uE7A8 rustc 1.86  \uE73C py 3.14  \uF0594 lunar-01",
        "\uF0E7 10,578 single-cell Nerd Fonts v3.5.1 glyphs | hhea 890/-185 intact",
      ].join("\n"),
    },
  };

  // Escalating deadpan refusals when a user tries to turn on coding ligatures.
  const LIGATURE_REFUSALS = [
    "REJECTED -- spacing='fixed'. Your compiler parses two tokens; your eyes deserve two tokens.",
    "STILL REJECTED -- Merging '!=' into a single glyph is typographic vandalism.",
    "LOCKED OUT -- '->' is a hyphen and a greater-than sign. Accept reality.",
    "SPEC VIOLATION -- Diana does not ship calt/liga coding arrows. Attempt logged to /dev/null.",
  ];

  // Merge optional page-specific copy overrides without altering default prototypes.
  const ACTIVE_ANATOMY = Object.assign({}, ANATOMY_NOTES, COPY.anatomyNotes || {});
  const ACTIVE_PRESETS = Object.assign({}, CODE_PRESETS, COPY.codePresets || {});
  const ACTIVE_REFUSALS = COPY.ligatureRefusals || LIGATURE_REFUSALS;
  const GRAFT_ON_LABEL = COPY.graftLabelOn || "Punctuation: 600 Graft";
  const GRAFT_OFF_LABEL = COPY.graftLabelOff || "Punctuation: 425 Raw";

  // Escape plain text for safe HTML injection.
  function escHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Token keyword and type sets for lightweight syntax highlighting across Go, Rust, and C++23.
  const SYNTAX_KW = new Set([
    "package", "func", "if", "else", "return", "for", "range", "var", "const", "type", "struct",
    "pub", "fn", "let", "mut", "in", "match", "use", "impl", "where",
    "template", "typename", "constexpr", "auto", "noexcept", "namespace", "class",
  ]);
  const SYNTAX_TYPES = new Set([
    "int", "bool", "error", "string", "byte", "rune", "usize", "isize", "u8", "u32", "i32",
    "Glyph", "Result", "Error", "Donor", "SemiBold600", "Ok", "Err", "Some", "None", "T", "fmt",
  ]);
  const SYNTAX_LITS = new Set(["true", "false", "nil", "nullptr"]);

  // Wrap every character in a plain text span, tagging the 24 grafted ASCII marks.
  function formatChars(chunk, highlightPunct) {
    let out = "";
    for (const ch of chunk) {
      const safe = escHtml(ch);
      if (GRAFT_SET.has(ch)) {
        const cls = highlightPunct ? "d-punct is-xray" : "d-punct";
        out += `<span class="${cls}">${safe}</span>`;
      } else {
        out += safe;
      }
    }
    return out;
  }

  // Tokenize a single non-comment code fragment into semantic spans + grafted operator spans.
  function highlightCodeFragment(frag, highlightPunct) {
    let out = "";
    let i = 0;
    const n = frag.length;
    while (i < n) {
      const ch = frag[i];

      // Quoted string literals ("..." or '...').
      if (ch === '"' || ch === "'") {
        let j = i + 1;
        while (j < n && frag[j] !== ch) {
          if (frag[j] === "\\") j += 2;
          else j += 1;
        }
        if (j < n) j += 1;
        out += `<span class="d-str">${formatChars(frag.slice(i, j), highlightPunct)}</span>`;
        i = j;
        continue;
      }

      // Hex or decimal numeric literals (including Rust/C++ suffixes like 0usize, 0u).
      if (/[0-9]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[0-9a-fA-FxXuUsSiIzZ_.]/.test(frag[j])) j += 1;
        out += `<span class="d-num">${formatChars(frag.slice(i, j), highlightPunct)}</span>`;
        i = j;
        continue;
      }

      // Identifiers, keywords, types, literals, and function calls.
      if (/[A-Za-z_]/.test(ch)) {
        let j = i + 1;
        while (j < n && /[A-Za-z0-9_]/.test(frag[j])) j += 1;
        const word = frag.slice(i, j);
        const nextCh = frag[j] || "";
        if (SYNTAX_KW.has(word)) {
          out += `<span class="d-kw">${escHtml(word)}</span>`;
        } else if (SYNTAX_LITS.has(word)) {
          out += `<span class="d-num">${escHtml(word)}</span>`;
        } else if (SYNTAX_TYPES.has(word)) {
          out += `<span class="d-type">${escHtml(word)}</span>`;
        } else if (nextCh === "(") {
          out += `<span class="d-fn">${escHtml(word)}</span>`;
        } else {
          out += escHtml(word);
        }
        i = j;
        continue;
      }

      // Single character (grafted punctuation or whitespace).
      out += formatChars(ch, highlightPunct);
      i += 1;
    }
    return out;
  }

  // Highlight a shell / Nerd Fonts terminal specimen line.
  function highlightShellLine(line, highlightPunct) {
    let out = "";
    const chars = Array.from(line);
    let i = 0;
    while (i < chars.length) {
      const ch = chars[i];
      const cp = ch.codePointAt(0);
      if ((cp >= 0xE000 && cp <= 0xF8FF) || cp >= 0xF0000) {
        out += `<span class="d-nf">${escHtml(ch)}</span>`;
        i += 1;
        continue;
      }
      if (ch === "$" && i === 0) {
        out += `<span class="d-prompt">$</span>`;
        i += 1;
        continue;
      }
      if (ch === "'") {
        let j = i + 1;
        while (j < chars.length && chars[j] !== "'") j += 1;
        if (j < chars.length) j += 1;
        out += `<span class="d-str">${formatChars(chars.slice(i, j).join(""), highlightPunct)}</span>`;
        i = j;
        continue;
      }
      // Highlight key tokens in shell output.
      if (/[A-Za-z0-9_-]/.test(ch)) {
        let j = i + 1;
        while (j < chars.length && /[A-Za-z0-9_.-]/.test(chars[j])) j += 1;
        const word = chars.slice(i, j).join("");
        if (word === "fc-query" || word === "Diana" || word === "FC_MONO") {
          out += `<span class="d-fn">${formatChars(word, highlightPunct)}</span>`;
        } else if (word === "False" || /^\d+(\.\d+)*$/.test(word)) {
          out += `<span class="d-num">${formatChars(word, highlightPunct)}</span>`;
        } else if (word === "philwo" || word === "main" || word === "hintslight") {
          out += `<span class="d-kw">${formatChars(word, highlightPunct)}</span>`;
        } else if (word === "kernel" || word === "go" || word === "rustc" || word === "py" || word === "lunar-01") {
          out += `<span class="d-type">${formatChars(word, highlightPunct)}</span>`;
        } else {
          out += formatChars(word, highlightPunct);
        }
        i = j;
        continue;
      }
      out += formatChars(ch, highlightPunct);
      i += 1;
    }
    return out;
  }

  // Render syntax-highlighted code HTML while keeping all 24 grafted marks individually toggleable.
  function renderCodeHtml(rawText, highlightPunct, preset) {
    const lines = rawText.split("\n");
    if (preset === "shell") {
      return lines.map((line) => highlightShellLine(line, highlightPunct)).join("\n");
    }
    return lines
      .map((line) => {
        // Locate line comment outside quoted strings.
        let commentIdx = -1;
        let inStr = null;
        for (let i = 0; i < line.length - 1; i++) {
          const c = line[i];
          if (inStr) {
            if (c === "\\") i += 1;
            else if (c === inStr) inStr = null;
          } else if (c === '"' || c === "'") {
            inStr = c;
          } else if (c === "/" && line[i + 1] === "/") {
            commentIdx = i;
            break;
          }
        }
        const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
        const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : "";
        return (
          highlightCodeFragment(codePart, highlightPunct) +
          (commentPart ? `<span class="d-comment">${formatChars(commentPart, highlightPunct)}</span>` : "")
        );
      })
      .join("\n");
  }

  // Build an exact 1000-UPM SVG diagram for a glyph with metrics, cell bounds, and optional 425 ghost.
  function buildGlyphSvg(ch, opts) {
    const g = DATA.glyphs[ch];
    const m = DATA.metrics;
    const showGhost = opts && opts.showGhost && g.rawPath;
    const showGrid = !opts || opts.showGrid !== false;
    const accent = (opts && opts.accent) || "currentColor";
    const ghostColor = (opts && opts.ghostColor) || "rgba(255, 80, 60, 0.72)";
    const gridColor = (opts && opts.gridColor) || "rgba(128, 128, 128, 0.28)";

    // ViewBox maps font space x in [-110..660], y inverted from [-260..960] -> SVG y in [-960..260].
    const lines = [];
    if (showGrid) {
      const guides = [
        { y: -m.ascent, label: "ASC 890" },
        { y: -m.capHeight, label: "CAP 735" },
        { y: -m.xHeight, label: "X-H 550" },
        { y: 0, label: "BASE 0" },
        { y: -m.descent, label: "DESC -185" },
      ];
      lines.push(`<rect x="0" y="${-m.ascent}" width="${m.advance}" height="${m.ascent - m.descent}" fill="none" stroke="${gridColor}" stroke-width="4" stroke-dasharray="14 10" />`);
      for (const guide of guides) {
        const strong = guide.y === 0 ? "1" : "0.7";
        lines.push(`<line x1="-85" y1="${guide.y}" x2="635" y2="${guide.y}" stroke="${gridColor}" stroke-opacity="${strong}" stroke-width="${guide.y === 0 ? 5 : 3}" />`);
        lines.push(`<text x="642" y="${guide.y + 11}" fill="currentColor" opacity="0.5" font-family="Diana, monospace" font-size="32">${guide.label}</text>`);
      }
      lines.push(`<text x="0" y="${-m.ascent - 26}" fill="currentColor" opacity="0.5" font-family="Diana, monospace" font-size="32">0</text>`);
      lines.push(`<text x="488" y="${-m.ascent - 26}" fill="currentColor" opacity="0.5" font-family="Diana, monospace" font-size="32">550 UPM</text>`);
    }

    // Highlight caret elevation caliper specifically for '^'.
    let caliper = "";
    if (ch === "^" && showGrid) {
      caliper = `
        <line x1="-42" y1="-750" x2="-42" y2="-457" stroke="${accent}" stroke-width="6" />
        <line x1="-58" y1="-750" x2="-26" y2="-750" stroke="${accent}" stroke-width="6" />
        <line x1="-58" y1="-457" x2="-26" y2="-457" stroke="${accent}" stroke-width="6" />
        <text x="-88" y="-592" fill="${accent}" font-family="Diana, monospace" font-size="34" transform="rotate(-90 -88 -592)" text-anchor="middle">457..750</text>
      `;
    }

    const ghostSvg = showGhost
      ? `<path d="${g.rawPath}" transform="scale(1,-1)" fill="none" stroke="${ghostColor}" stroke-width="11" stroke-dasharray="18 10" />`
      : "";

    const fillSvg = `<path d="${g.path}" transform="scale(1,-1)" fill="${opts && opts.wireframe ? "none" : "currentColor"}" stroke="${opts && opts.wireframe ? accent : "none"}" stroke-width="${opts && opts.wireframe ? 9 : 0}" />`;

    return `<svg viewBox="-120 -965 920 1230" class="d-glyph-svg" aria-label="Glyph outline for ${escHtml(ch)}">
      ${lines.join("")}
      ${caliper}
      ${fillSvg}
      ${ghostSvg}
    </svg>`;
  }

  // Render an interactive HTML table/grid of a real FreeType 20 px grayscale bitmap.
  function buildPixelGridHtml(bmp, label, sublabel, isDark) {
    const cols = bmp.w;
    let cells = "";
    let maxStem = 0;
    let solid255Count = 0;

    for (let y = 0; y < bmp.rows.length; y++) {
      for (let x = 0; x < cols; x++) {
        const v = bmp.rows[y][x];
        if (v === 255) solid255Count++;
        // Track peak alpha in typical vertical stem rows (lower half of H/n).
        if (y >= Math.floor(bmp.rows.length * 0.65) && v > maxStem) {
          maxStem = v;
        }
        const ratio = (v / 255).toFixed(3);
        const bg = isDark
          ? `rgba(245, 243, 238, ${ratio})`
          : `rgba(17, 17, 17, ${ratio})`;
        const txtColor = isDark
          ? (v > 140 ? "#090a0c" : "rgba(255,255,255,0.45)")
          : (v > 140 ? "#faf9f6" : "rgba(17,17,17,0.42)");
        const peakClass = v === 255 ? " is-255" : (v >= 180 ? " is-mid" : "");
        cells += `<div class="d-px-cell${peakClass}" style="background:${bg};color:${txtColor}" title="x=${x}, y=${y}: alpha=${v}/255 (${Math.round((v / 255) * 100)}%)">${v > 0 ? v : ""}</div>`;
      }
    }

    return `
      <div class="d-px-card">
        <div class="d-px-head">
          <span class="d-px-title">${escHtml(label)}</span>
          <span class="d-px-meta">${escHtml(sublabel)}</span>
        </div>
        <div class="d-px-grid" style="grid-template-columns:repeat(${cols}, minmax(0, 1fr))">${cells}</div>
        <div class="d-px-foot">
          <span>${bmp.w}x${bmp.h} px @ 20 px</span>
          <span>255/255 pixels: <strong>${solid255Count}</strong></span>
          <span>Lower-stem peak: <strong>${maxStem}/255</strong></span>
        </div>
      </div>
    `;
  }

  // Initialize live playground controls on a container with data-diana-playground.
  function initPlayground(root) {
    const codeDisplay = root.querySelector("[data-code-display]");
    const editor = root.querySelector("[data-code-editor]");
    const modeTabs = root.querySelectorAll("[data-preset]");
    const sizeSlider = root.querySelector("[data-size-slider]");
    const sizeReadout = root.querySelector("[data-size-readout]");
    const btnWeight = root.querySelector("[data-toggle-weight]");
    const btnItalic = root.querySelector("[data-toggle-italic]");
    const btnGraft = root.querySelector("[data-toggle-graft]");
    const btnXray = root.querySelector("[data-toggle-xray]");
    const btnLig = root.querySelector("[data-toggle-ligatures]");
    const ligAlert = root.querySelector("[data-ligature-alert]");

    const state = {
      preset: "go",
      text: ACTIVE_PRESETS.go.code,
      size: 16,
      bold: false,
      italic: false,
      grafted: true,
      xray: false,
      ligAttempts: 0,
      customEdit: false,
    };

    function sync() {
      const fam = state.grafted ? '"Diana", monospace' : '"DianaRaw", monospace';
      const weight = state.bold ? "700" : "400";
      const style = state.italic ? "italic" : "normal";

      if (codeDisplay) {
        codeDisplay.style.fontFamily = fam;
        codeDisplay.style.fontSize = `${state.size}px`;
        codeDisplay.style.fontWeight = weight;
        codeDisplay.style.fontStyle = style;
        codeDisplay.innerHTML = renderCodeHtml(state.text, state.xray, state.preset);
        codeDisplay.hidden = state.customEdit;
      }
      if (editor) {
        editor.style.fontFamily = fam;
        editor.style.fontSize = `${state.size}px`;
        editor.style.fontWeight = weight;
        editor.style.fontStyle = style;
        editor.hidden = !state.customEdit;
        if (editor.value !== state.text) editor.value = state.text;
      }
      if (sizeReadout) sizeReadout.textContent = `${state.size}px`;
      if (btnWeight) btnWeight.classList.toggle("is-active", state.bold);
      if (btnItalic) btnItalic.classList.toggle("is-active", state.italic);
      if (btnGraft) {
        btnGraft.classList.toggle("is-active", state.grafted);
        const lbl = btnGraft.querySelector("[data-graft-label]");
        if (lbl) lbl.textContent = state.grafted ? GRAFT_ON_LABEL : GRAFT_OFF_LABEL;
      }
      if (btnXray) btnXray.classList.toggle("is-active", state.xray);

      modeTabs.forEach((tab) => {
        tab.classList.toggle("is-active", tab.dataset.preset === state.preset);
      });
    }

    modeTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const key = tab.dataset.preset;
        state.preset = key;
        if (key === "free") {
          state.customEdit = true;
          if (!state.text) state.text = ACTIVE_PRESETS.go.code;
        } else {
          state.customEdit = false;
          state.text = ACTIVE_PRESETS[key].code;
        }
        sync();
        if (state.customEdit && editor) editor.focus();
      });
    });

    if (editor) {
      editor.addEventListener("input", () => {
        state.text = editor.value;
      });
    }
    if (sizeSlider) {
      sizeSlider.addEventListener("input", () => {
        state.size = Number(sizeSlider.value);
        sync();
      });
    }
    if (btnWeight) {
      btnWeight.addEventListener("click", () => {
        state.bold = !state.bold;
        sync();
      });
    }
    if (btnItalic) {
      btnItalic.addEventListener("click", () => {
        state.italic = !state.italic;
        sync();
      });
    }
    if (btnGraft) {
      btnGraft.addEventListener("click", () => {
        state.grafted = !state.grafted;
        sync();
      });
    }
    if (btnXray) {
      btnXray.addEventListener("click", () => {
        state.xray = !state.xray;
        sync();
      });
    }
    if (btnLig) {
      btnLig.addEventListener("click", () => {
        const idx = Math.min(state.ligAttempts, ACTIVE_REFUSALS.length - 1);
        state.ligAttempts += 1;
        btnLig.classList.add("is-rejected");
        if (ligAlert) {
          const suffix = state.ligAttempts > ACTIVE_REFUSALS.length
            ? (COPY.ligatureRepeatSuffix
                ? COPY.ligatureRepeatSuffix.replace("{n}", String(state.ligAttempts))
                : ` (Attempt #${state.ligAttempts})`)
            : "";
          ligAlert.textContent = ACTIVE_REFUSALS[idx] + suffix;
          ligAlert.classList.add("is-visible");
        }
        window.setTimeout(() => {
          btnLig.classList.remove("is-rejected");
        }, 420);
      });
    }

    sync();
  }

  // Initialize interactive 10-glyph anatomy viewer with exact 1000-UPM SVG outlines.
  function initAnatomy(root) {
    const picker = root.querySelector("[data-anatomy-picker]");
    const stage = root.querySelector("[data-anatomy-stage]");
    const titleEl = root.querySelector("[data-anatomy-title]");
    const tagEl = root.querySelector("[data-anatomy-tag]");
    const metaEl = root.querySelector("[data-anatomy-meta]");
    const noteEl = root.querySelector("[data-anatomy-note]");
    const ghostBtn = root.querySelector("[data-anatomy-ghost]");
    const wireBtn = root.querySelector("[data-anatomy-wire]");
    const accent = root.dataset.accent || "#e03c28";

    const chars = Object.keys(ACTIVE_ANATOMY);
    const state = { current: "^", showGhost: true, wireframe: false };

    if (picker) {
      picker.innerHTML = chars
        .map(
          (ch) =>
            `<button type="button" class="d-anatomy-btn" data-char="${escHtml(ch)}">${escHtml(ch)}</button>`
        )
        .join("");
      picker.querySelectorAll(".d-anatomy-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.current = btn.dataset.char;
          render();
        });
      });
    }

    if (ghostBtn) {
      ghostBtn.addEventListener("click", () => {
        state.showGhost = !state.showGhost;
        render();
      });
    }
    if (wireBtn) {
      wireBtn.addEventListener("click", () => {
        state.wireframe = !state.wireframe;
        render();
      });
    }

    function render() {
      const ch = state.current;
      const g = DATA.glyphs[ch];
      const info = ACTIVE_ANATOMY[ch];
      if (stage) {
        stage.innerHTML = buildGlyphSvg(ch, {
          showGhost: state.showGhost,
          wireframe: state.wireframe,
          accent: accent,
          ghostColor: accent,
        });
      }
      if (titleEl) titleEl.textContent = info.title;
      if (tagEl) tagEl.textContent = info.tag;
      if (metaEl) {
        metaEl.textContent = `${g.code} | adv ${g.adv} UPM | bbox [${g.bbox.join(", ")}] | ${info.donor}`;
      }
      if (noteEl) noteEl.textContent = info.note;
      if (ghostBtn) {
        ghostBtn.disabled = !g.rawPath;
        ghostBtn.classList.toggle("is-active", state.showGhost && !!g.rawPath);
      }
      if (wireBtn) wireBtn.classList.toggle("is-active", state.wireframe);
      if (picker) {
        picker.querySelectorAll(".d-anatomy-btn").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.char === ch);
        });
      }
    }

    render();
  }

  // Initialize the 24-glyph grafted punctuation showcase wall.
  function initGraftWall(root) {
    const grid = root.querySelector("[data-graft-grid]");
    const detail = root.querySelector("[data-graft-detail]");
    const accent = root.dataset.accent || "#e03c28";
    if (!grid) return;

    let selected = ";";

    grid.innerHTML = DATA.graftedPunct
      .map(
        (ch) =>
          `<button type="button" class="d-graft-tile" data-ch="${escHtml(ch)}">
            <span class="d-graft-char">${escHtml(ch)}</span>
            <span class="d-graft-cp">${DATA.glyphs[ch].code}</span>
          </button>`
      )
      .join("");

    function renderDetail() {
      grid.querySelectorAll(".d-graft-tile").forEach((el) => {
        el.classList.toggle("is-active", el.dataset.ch === selected);
      });
      if (!detail) return;
      const g = DATA.glyphs[selected];
      const svgRaw = buildGlyphSvg(selected, { showGrid: false, showGhost: false, accent });
      const rawPathOnly = `<svg viewBox="-120 -965 920 1230" class="d-glyph-svg"><path d="${g.rawPath}" transform="scale(1,-1)" fill="currentColor" /></svg>`;
      const svgOverlay = buildGlyphSvg(selected, { showGrid: true, showGhost: true, accent, ghostColor: accent });
      const rawW = g.rawBbox[2] - g.rawBbox[0];
      const newW = g.bbox[2] - g.bbox[0];
      const rawH = g.rawBbox[3] - g.rawBbox[1];
      const newH = g.bbox[3] - g.bbox[1];
      detail.innerHTML = `
        <div class="d-graft-compare">
          <div class="d-graft-box"><span>425 Stock (${rawW}x${rawH})</span>${rawPathOnly}</div>
          <div class="d-graft-box"><span>600 Donor Graft (${newW}x${newH})</span>${svgRaw}</div>
          <div class="d-graft-box is-wide"><span>Overlay (Dashed = 425 Stock)</span>${svgOverlay}</div>
        </div>
      `;
    }

    grid.querySelectorAll(".d-graft-tile").forEach((el) => {
      el.addEventListener("click", () => {
        selected = el.dataset.ch;
        renderDetail();
      });
    });

    renderDetail();
  }

  // Initialize interactive FreeType 20 px grayscale pixel-alpha audit.
  function initPixelAudit(root) {
    const stage = root.querySelector("[data-pixel-stage]");
    const buttons = root.querySelectorAll("[data-pixel-mode]");
    const summaryEl = root.querySelector("[data-pixel-summary]");

    const isDarkTheme = () => root.dataset.theme === "dark";

    const pxCopy = COPY.pixelSummaries || {};
    const modes = {
      stemH: {
        left: () => buildPixelGridHtml(DATA.bitmaps20.iosevka500["H"], "Iosevka 500-width -- 'H'", "Vertical stems split: 184 | 216 (84.7% peak)", isDarkTheme()),
        right: () => buildPixelGridHtml(DATA.bitmaps20.diana550["H"], "Diana 550-width -- 'H'", "Vertical stems locked: 128 | 255 | 40 (100% core)", isDarkTheme()),
        summary: pxCopy.stemH || "At 20 px grayscale (hintslight), stock 500-width Iosevka never hits 255/255 on vertical stems -- every column caps at 216/255. Widening the cell to 550 units at weight 425 locks both stems onto an exact 255/255 solid pixel spine.",
      },
      stemN: {
        left: () => buildPixelGridHtml(DATA.bitmaps20.iosevka500["n"], "Iosevka 500-width -- 'n'", "Both legs split across fractional columns (216 max)", isDarkTheme()),
        right: () => buildPixelGridHtml(DATA.bitmaps20.diana550["n"], "Diana 550-width -- 'n'", "Both legs centered on solid 255/255 pixel cores", isDarkTheme()),
        summary: pxCopy.stemN || "Lowercase 'n' determines the perceived crispness of every paragraph of code. Diana's 550-unit geometry delivers a full 255/255 vertical core on both legs from x-height to baseline.",
      },
      colon: {
        left: () => buildPixelGridHtml(DATA.bitmaps20.dianaRaw[":"], "Unpatched 425 -- ':'", "4 solid 255/255 core pixels per dot", isDarkTheme()),
        right: () => buildPixelGridHtml(DATA.bitmaps20.diana550[":"], "Diana 600 Graft -- ':'", "6 solid 255/255 core pixels per dot (+50%)", isDarkTheme()),
        summary: pxCopy.colon || "Grafting ':' from the SemiBold (600) donor adds 50% more full-opacity core pixels per dot while keeping fonthashint=False so FreeType autofits every glyph uniformly.",
      },
      semi: {
        left: () => buildPixelGridHtml(DATA.bitmaps20.dianaRaw[";"], "Unpatched 425 -- ';'", "Thin comma tail fades on dark OLED panels", isDarkTheme()),
        right: () => buildPixelGridHtml(DATA.bitmaps20.diana550[";"], "Diana 600 Graft -- ';'", "Solid 255/255 upper dot and high-contrast tail", isDarkTheme()),
        summary: pxCopy.semi || "Unlike Pragmasevka and Iosvmata (which run FontForge scripts after ttfautohint and leave punctuation with 0 bytes of bytecode inside hinted fonts), Diana stays 100% unhinted so ';', ':', and '{}' match the exact sharpness of Latin stems.",
      },
    };

    let current = "stemH";

    function render() {
      const m = modes[current];
      if (stage) stage.innerHTML = m.left() + m.right();
      if (summaryEl) summaryEl.textContent = m.summary;
      buttons.forEach((b) => b.classList.toggle("is-active", b.dataset.pixelMode === current));
    }

    buttons.forEach((b) => {
      b.addEventListener("click", () => {
        current = b.dataset.pixelMode;
        render();
      });
    });

    render();
  }

  // Populate the single-cell Nerd Fonts v3.5.1 showcase grid.
  function initNerdShelf(root) {
    root.innerHTML = DATA.nfIcons
      .map(
        (ic) => `
          <div class="d-nf-item" title="${escHtml(ic.label)} (${ic.code})">
            <span class="d-nf-glyph">${String.fromCodePoint(ic.cp)}</span>
            <span class="d-nf-name">${escHtml(ic.label)}</span>
            <span class="d-nf-code">${ic.code}</span>
          </div>
        `
      )
      .join("");
  }

  // Boot all widgets present in the document.
  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-diana-playground]").forEach(initPlayground);
    document.querySelectorAll("[data-diana-anatomy]").forEach(initAnatomy);
    document.querySelectorAll("[data-diana-graft-wall]").forEach(initGraftWall);
    document.querySelectorAll("[data-diana-pixel-audit]").forEach(initPixelAudit);
    document.querySelectorAll("[data-diana-nf-shelf]").forEach(initNerdShelf);
  });
})();
