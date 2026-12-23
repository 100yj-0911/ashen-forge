// 발표 모드: 버튼을 누르면 화면을 가득 채우고, 방향키나 발표용 리모컨으로 넘긴다
const page = document.querySelector("#page");
const deck = document.querySelector("#deck");
const slides = [...deck.querySelectorAll(".slide")];
const count = document.querySelector("#count");
let now = 0;
let opener = null; // 닫은 뒤 돌아갈 버튼
let idleTimer = 0;

function show(index) {
  now = Math.min(Math.max(index, 0), slides.length - 1);
  slides.forEach((slide, i) => slide.classList.toggle("on", i === now));
  count.textContent = `${now + 1} / ${slides.length}`;
  // 주소에 번호를 남겨서, 새로고침해도 보던 장으로 돌아온다
  history.replaceState(null, "", `#slide-${now + 1}`);
}

function open(index = 0) {
  opener = document.activeElement;
  deck.hidden = false;
  page.inert = true; // 뒤에 있는 소개 페이지가 키보드에 반응하지 않게
  document.body.style.overflow = "hidden";
  show(index);
  deck.focus();
  wake();
}

function close() {
  deck.hidden = true;
  page.inert = false;
  document.body.style.overflow = "";
  history.replaceState(null, "", location.pathname + location.search);
  if (document.fullscreenElement) document.exitFullscreen();
  opener?.focus();
}

// 마우스를 잠시 두면 커서와 버튼을 숨긴다
function wake() {
  deck.classList.remove("idle");
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => deck.classList.add("idle"), 2500);
}

document.querySelectorAll("[data-present]").forEach((button) =>
  button.addEventListener("click", () => {
    open();
    // 전체 화면을 막아 둔 브라우저에서도 발표는 할 수 있게 실패는 넘긴다
    document.documentElement.requestFullscreen?.().catch(() => {});
  }));

deck.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (button?.dataset.go) show(now + Number(button.dataset.go));
  else if (button) close();
  else show(now + (event.clientX < innerWidth / 3 ? -1 : 1)); // 왼쪽 3분의 1을 누르면 뒤로
});

deck.addEventListener("mousemove", wake);

document.addEventListener("keydown", (event) => {
  if (deck.hidden || event.ctrlKey || event.altKey || event.metaKey) return;
  const onButton = event.target.closest?.("button");
  if ((event.key === " " || event.key === "Enter") && onButton) return; // 버튼을 고른 채 누르면 그 버튼이 눌린다
  // PageUp, PageDown은 발표용 리모컨이 보내는 키
  const moves = { ArrowRight: now + 1, ArrowDown: now + 1, PageDown: now + 1, " ": now + 1, Enter: now + 1, ArrowLeft: now - 1, ArrowUp: now - 1, PageUp: now - 1, Home: 0, End: slides.length - 1 };
  if (event.key in moves) { event.preventDefault(); show(moves[event.key]); }
  if (event.key === "Escape") close();
});

// 전체 화면에서 Esc를 누르면 브라우저가 키를 가로채 전체 화면만 풀린다. 그때 발표도 함께 닫는다
document.addEventListener("fullscreenchange", () => {
  if (!document.fullscreenElement && !deck.hidden) close();
});

const asked = location.hash.match(/^#slide-(\d+)$/);
if (asked) open(Number(asked[1]) - 1);
