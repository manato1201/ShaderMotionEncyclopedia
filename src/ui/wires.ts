/* ノードのスキン: 同じ入れ物の中の [data-node] のパネルを、上から順にベジェのワイヤーでつなぐ。
   出口は前のパネルの左下のソケット、入口は次のパネルの左上のソケット。ワイヤーは左の余白へふくらませる。
   入れ物の中身の座標で描くので、スクロールでは描き直さない(大きさ・中身が変わったときだけ描き直す)。 */

const NS = "http://www.w3.org/2000/svg";

export function mountWires(container: HTMLElement): () => void {
  const svg = document.createElementNS(NS, "svg");
  svg.classList.add("wires");
  svg.setAttribute("aria-hidden", "true");
  container.prepend(svg);
  let raf = 0;
  const draw = () => {
    raf = 0;
    const nodes = Array.from(
      container.querySelectorAll<HTMLElement>("[data-node]"),
    ).filter(
      (n) =>
        !n.hidden && n.offsetParent !== null && n.closest("[data-node]") === n,
    );
    for (const n of nodes) ro.observe(n); // パネルの大きさが変わったら描き直す
    const base = container.getBoundingClientRect();
    const ox = -base.left + container.scrollLeft,
      oy = -base.top + container.scrollTop;
    svg.setAttribute("width", String(container.scrollWidth));
    svg.setAttribute("height", String(container.scrollHeight));
    svg.replaceChildren();
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1]!.getBoundingClientRect();
      const b = nodes[i]!.getBoundingClientRect();
      const x1 = a.left + ox,
        y1 = a.bottom + oy - 16;
      const x2 = b.left + ox,
        y2 = b.top + oy + 16;
      const bulge = Math.min(34, Math.max(14, Math.abs(y2 - y1) * 0.35));
      const p = document.createElementNS(NS, "path");
      p.setAttribute(
        "d",
        `M${x1},${y1} C${x1 - bulge},${y1} ${x2 - bulge},${y2} ${x2},${y2}`,
      );
      p.classList.add("wire");
      p.style.setProperty(
        "--wire",
        getComputedStyle(nodes[i - 1]!).getPropertyValue("--node-color") ||
          "#8b93a1",
      );
      svg.append(p);
      for (const [x, y, cls] of [
        [x1, y1, "sock sock--out"],
        [x2, y2, "sock sock--in"],
      ] as const) {
        const c = document.createElementNS(NS, "circle");
        c.setAttribute("cx", String(x));
        c.setAttribute("cy", String(y));
        c.setAttribute("r", "4.5");
        c.setAttribute("class", cls);
        svg.append(c);
      }
    }
  };
  const schedule = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const ro = new ResizeObserver(schedule);
  ro.observe(container);
  const mo = new MutationObserver((records) => {
    // 自分の描いた SVG の変化では描き直さない
    // 毎フレーム変わる所(ビューアの HUD・時間・バー・数値)の変化でも描き直さない
    const quiet = (r: MutationRecord) => {
      if (svg.contains(r.target)) return true;
      const el = r.target instanceof Element ? r.target : r.target.parentElement;
      return !!el?.closest(".viewer, .player-time, .lab-value, .seek");
    };
    if (records.every(quiet)) return;
    schedule();
  });
  mo.observe(container, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["hidden", "class", "style"],
  });
  window.addEventListener("resize", schedule);
  schedule();
  return () => {
    cancelAnimationFrame(raf);
    ro.disconnect();
    mo.disconnect();
    window.removeEventListener("resize", schedule);
    svg.remove();
  };
}
