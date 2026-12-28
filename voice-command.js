(function () {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const GITHUB = "https://github.com/kumarakshay7";

  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "🎤 Voice Command";
  btn.style.cssText = "position:fixed;left:20px;bottom:20px;z-index:9999;padding:12px 18px;border-radius:30px;border:1px solid #fff;background:#07090d;color:#fff;cursor:pointer;max-width:80vw";
  document.body.appendChild(btn);

  if (!Recognition) {
    btn.textContent = "Voice works in Chrome or Edge";
    btn.disabled = true;
    return;
  }

  // Finds a heading by its text, so no extra IDs are needed
  function show(text) {
    const el = [...document.querySelectorAll("h2, h3")]
      .find(h => h.textContent.toLowerCase().includes(text));
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  const go = url => () => { window.location.href = url; };

  // [words you can say, action]. The first match wins.
  const commands = [
    [["home", "top", "start"], () => window.scrollTo({ top: 0, behavior: "smooth" })],
    [["rag"], go(GITHUB + "/Azure-RAG-Assignments")],
    [["vehicle"], go(GITHUB + "/computer-vision-yolo")],
    [["yolo 11", "yolo11", "optimization"], go(GITHUB + "/artikate-cv-ml-engineer-assignment")],
    [["github", "git hub", "get hub", "git up", "get up", "github profile"], go(GITHUB)],
    [["linkedin", "linked in"], go("https://www.linkedin.com/in/akshaykumar17/")],
    [["resume", "cv"], go("resume.pdf")],
    [["education", "mba"], () => show("mba")],
    [["certificat"], () => show("certifications")],
    [["experience"], () => show("experience & education")],
    [["marketing"], () => show("marketing mix modeling")],
    [["power"], () => show("power platform & bi")],
    [["project", "work"], () => show("projects that show")],
    [["skill"], () => show("technical skills")],
    [["contact", "connect"], () => show("looking for my next")],
    [["scroll down"], () => window.scrollBy({ top: innerHeight * 0.8, behavior: "smooth" })],
    [["scroll up"], () => window.scrollBy({ top: -innerHeight * 0.8, behavior: "smooth" })]
  ];

  // "project 2" shows it, "open project 2 repo" opens its GitHub repo
  const PROJECTS = [
    ["marketing mix modeling", null],
    ["enterprise rag", "/Azure-RAG-Assignments"],
    ["vehicle detection", "/computer-vision-yolo"],
    ["yolo11 model", "/artikate-cv-ml-engineer-assignment"],
    ["power platform & bi", null]
  ];
  const NUMBERS = { "1": 0, one: 0, first: 0, "2": 1, two: 1, to: 1, too: 1, second: 1,
    "3": 2, three: 2, third: 2, "4": 3, four: 3, for: 3, fourth: 3, "5": 4, five: 4, fifth: 4 };
  let last = null;

  function projectCommand(said) {
    const m = said.match(/project (?:number )?(\w+)/);
    const n = m ? NUMBERS[m[1]] : undefined;
    const wantsRepo = /\brepo|view code/.test(said);
    if (n !== undefined) last = PROJECTS[n];
    else if (!wantsRepo || !last || /rag|vehicle|yolo|optimization|github/.test(said)) return false;
    if (wantsRepo && last[1]) window.location.href = GITHUB + last[1];
    else {
      show(last[0]);
      if (wantsRepo) btn.textContent = "This project has no public repo";
    }
    return true;
  }

  const rec = new Recognition();
  rec.lang = "en-IN";
  rec.continuous = true;
  let active = false;

  function stop(message) {
    active = false;
    rec.stop();
    btn.textContent = message || "🎤 Voice Command";
  }

  btn.onclick = () => {
    if (active) return stop();
    active = true;
    rec.start();
    btn.textContent = "🔴 Listening... (click to stop)";
  };

  rec.onresult = e => {
    const said = e.results[e.results.length - 1][0].transcript.toLowerCase();
    if (said.includes("stop")) return stop();
    btn.textContent = "✅ " + said;
    if (projectCommand(said)) return;
    const match = commands.find(([words]) =>
      words.some(w => new RegExp("\\b" + w).test(said)));
    btn.textContent = (match ? "✅ " : "❓ ") + said;
    if (match) match[1]();
  };

  rec.onerror = e => {
    if (e.error === "not-allowed") stop("Please allow the microphone");
  };
  rec.onend = () => { if (active) rec.start(); };
})();
