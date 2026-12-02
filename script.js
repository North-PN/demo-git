const initialState = {
  localMain: [
    { id: "A1", message: "Initial project" },
    { id: "A2", message: "Add README" },
  ],
  localFeature: [],
  remoteMain: [
    { id: "A1", message: "Initial project" },
    { id: "A2", message: "Add README" },
  ],
  remoteFeature: [],
};

let state = structuredClone(initialState);
let commitNumber = 1;
let conflictActive = false;

const $ = (id) => document.getElementById(id);

function hasCommit(list, id) {
  return list.some((commit) => commit.id === id);
}

function renderCommits(elementId, commits) {
  const container = $(elementId);

  if (commits.length === 0) {
    container.innerHTML = '<span class="empty-branch">No commits yet</span>';
    return;
  }

  container.innerHTML = commits
    .map(
      (commit) => `
    <div class="commit-chip">
      <strong>${commit.id}</strong>
      <small>${commit.message}</small>
    </div>
  `,
    )
    .join("");
}

function render() {
  renderCommits("localMain", state.localMain);
  renderCommits("localFeature", state.localFeature);
  renderCommits("remoteMain", state.remoteMain);
  renderCommits("remoteFeature", state.remoteFeature);

  const localAhead =
    countMissing(state.localMain, state.remoteMain) +
    countMissing(state.localFeature, state.remoteFeature);

  const remoteAhead =
    countMissing(state.remoteMain, state.localMain) +
    countMissing(state.remoteFeature, state.localFeature);

  $("localStatus").textContent =
    localAhead > 0
      ? `${localAhead} commit(s) exist locally but are not on GitHub.`
      : "No new local commits waiting to be pushed.";

  $("remoteStatus").textContent =
    remoteAhead > 0
      ? `${remoteAhead} commit(s) exist on GitHub but are not local.`
      : "No new remote commits waiting to be pulled.";
}

function countMissing(source, target) {
  return source.filter((commit) => !hasCommit(target, commit.id)).length;
}

function showExplanation(title, message) {
  $("exTitle").textContent = title;
  $("exText").textContent = message;
}

function createCommitId() {
  return `L${String(commitNumber++).padStart(2, "0")}`;
}

// 1. COMMIT
$("commitBtn").addEventListener("click", () => {
  const commit = {
    id: createCommitId(),
    message: "Add profile field",
  };

  state.localFeature.push(commit);

  render();

  showExplanation(
    "Commit — บันทึกการเปลี่ยนแปลงใน Local",
    `สร้าง Commit ${commit.id} ใน Local Branch: feature/profile แล้ว แต่ GitHub ยังไม่มี Commit นี้ ต้อง Push ก่อนทีมจึงจะเห็น`,
  );
});

// 2. PUSH
$("pushBtn").addEventListener("click", () => {
  const pending = state.localFeature.filter(
    (commit) => !hasCommit(state.remoteFeature, commit.id),
  );

  if (pending.length === 0) {
    showExplanation(
      "Nothing to Push",
      "ไม่มี Commit ใหม่บน Local feature/profile ที่ต้องส่งขึ้น GitHub ลองกด Commit ก่อน",
    );
    return;
  }

  state.remoteFeature = state.localFeature.map((commit) => ({ ...commit }));

  render();

  showExplanation(
    "Push — ส่ง Commit จาก Local ไป GitHub",
    `ส่ง ${pending.length} Commit ไปยัง origin/feature/profile สำเร็จ ตอนนี้ Remote Repository มี Commit เหล่านี้แล้ว`,
  );
});

// 3. PULL
$("pullBtn").addEventListener("click", () => {
  const pending = state.remoteMain.filter(
    (commit) => !hasCommit(state.localMain, commit.id),
  );

  if (pending.length === 0) {
    showExplanation(
      "Nothing to Pull",
      "Remote main ไม่มี Commit ใหม่กว่า Local main ในตัวอย่างนี้ ลองกด Teammate Push เพื่อจำลองว่ามีเพื่อนส่งงานขึ้น GitHub",
    );
    return;
  }

  // Simplified demo: fast-forward Local main
  state.localMain = state.remoteMain.map((commit) => ({ ...commit }));

  render();

  showExplanation(
    "Pull — ดึงการเปลี่ยนแปลงจาก GitHub",
    `ดึง ${pending.length} Commit จาก origin/main มายัง Local main สำเร็จ ตัวอย่างนี้จำลองกรณีที่สามารถ Fast-forward ได้`,
  );
});

// 4. MERGE
$("mergeBtn").addEventListener("click", () => {
  const incoming = state.localFeature.filter(
    (commit) => !hasCommit(state.localMain, commit.id),
  );

  if (incoming.length === 0) {
    showExplanation(
      "Nothing to Merge",
      "ไม่มี Commit ใหม่ใน feature/profile ที่ยังไม่อยู่ใน main ลองกด Commit ก่อน",
    );
    return;
  }

  state.localMain.push(...incoming.map((commit) => ({ ...commit })));

  render();

  showExplanation(
    "Merge — รวม feature เข้ากับ Local main",
    `นำ ${incoming.length} Commit จาก Local feature/profile มารวมใน Local main แล้ว แต่ origin/main ยังไม่เปลี่ยน หากต้องการส่งผล Merge ขึ้น GitHub ต้อง Push main ด้วย`,
  );
});

// 5. SIMULATE A TEAMMATE PUSH
$("remoteCommitBtn").addEventListener("click", () => {
  const commit = {
    id: `T${String(commitNumber++).padStart(2, "0")}`,
    message: "Teammate update README",
  };

  state.remoteMain.push(commit);

  render();

  showExplanation(
    "Teammate Push — มี Commit ใหม่บน GitHub",
    `จำลองว่าเพื่อนร่วมทีม Push Commit ${commit.id} ขึ้น origin/main แล้ว Local ของเรายังไม่มี Commit นี้ ลองกด Pull เพื่อดึงลงมา`,
  );
});

// 6. RESET
$("resetBtn").addEventListener("click", () => {
  state = structuredClone(initialState);
  commitNumber = 1;

  render();

  showExplanation(
    "Demo Reset",
    "กลับสู่สถานะเริ่มต้น Local main และ Remote origin/main มี Commit A1 และ A2 เหมือนกัน",
  );
});

// 7. MERGE CONFLICT SIMULATOR
function setConflictButtons(enabled) {
  $("resolveCurrentBtn").disabled = !enabled;
  $("resolveIncomingBtn").disabled = !enabled;
  $("resolveBothBtn").disabled = !enabled;
}

function showConflictResult(title, message, className = "") {
  const result = $("conflictResult");

  result.className = `conflict-result ${className}`;
  result.replaceChildren();

  const heading = document.createElement("strong");
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.textContent = message;

  result.append(heading, paragraph);
}

$("createConflictBtn").addEventListener("click", () => {
  conflictActive = true;
  setConflictButtons(true);

  const result = $("conflictResult");

  result.className = "conflict-result is-conflict";
  result.innerHTML = `
    <strong>⚠ Merge Conflict Detected!</strong>
    <p>Git พบว่าทั้งสอง Branch แก้ไขบรรทัดเดียวกัน จึงไม่สามารถเลือกการเปลี่ยนแปลงให้อัตโนมัติได้</p>
    <pre><code>&lt;&lt;&lt;&lt;&lt;&lt;&lt; HEAD
Hello team!
=======
Hello everyone!
&gt;&gt;&gt;&gt;&gt;&gt;&gt; feature/greeting</code></pre>
    <p>เลือกวิธีแก้ Conflict ด้านบนเพื่อทดลอง</p>
  `;
});

function resolveConflict(choice, finalText) {
  if (!conflictActive) return;

  conflictActive = false;
  setConflictButtons(false);

  const result = $("conflictResult");

  result.className = "conflict-result is-resolved";
  result.replaceChildren();

  const heading = document.createElement("strong");
  heading.textContent = "✓ Conflict Resolved!";

  const description = document.createElement("p");
  description.textContent = choice;

  const output = document.createElement("pre");
  output.textContent = finalText;

  result.append(heading, description, output);
}

$("resolveCurrentBtn").addEventListener("click", () => {
  resolveConflict("เลือก Current Change จาก main", "Hello team!");
});

$("resolveIncomingBtn").addEventListener("click", () => {
  resolveConflict(
    "เลือก Incoming Change จาก feature/greeting",
    "Hello everyone!",
  );
});

$("resolveBothBtn").addEventListener("click", () => {
  resolveConflict(
    "รวมเนื้อหาจากทั้งสอง Branch ด้วยการแก้ไขเอง",
    "Hello team and everyone!",
  );
});

// Initial rendering
render();
showExplanation(
  "Ready to explore!",
  "เริ่มจาก Local main และ Remote origin/main ที่มี Commit A1 และ A2 เหมือนกัน ลองกด Commit เพื่อทดลอง",
);
setConflictButtons(false);
