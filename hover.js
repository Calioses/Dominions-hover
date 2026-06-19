document.addEventListener('DOMContentLoaded', function () {
  if (!document.getElementById('illwikihover-style')) {
    const style = document.createElement('style');
    style.id = 'illwikihover-style';
    style.textContent =
      'span.illwikihover_link { text-decoration: underline; text-decoration: underline dashed green; cursor: help; }' +
      'div.illwikihover_popup { border: 4px solid #ac8400; border-radius: 10px; box-shadow: 5px 5px 5px #888888; position: fixed; width: 325px; max-width: 90vw; font-size: 8pt; line-height: 1; background: #ded0b7; display: none; z-index: 1000; }' +
      'div.illwikihover_popup img { display: block; width: 100%; height: auto; border-radius: 6px; }';
    document.head.appendChild(style);
  }

  const typeMap = {
    spellid: 'spells',
    itemid: 'items',
    unitid: 'units',
  };

  const isTouch = window.matchMedia('(pointer: coarse)').matches;
  const popupWidth = 325;

  document.querySelectorAll('span.illwikihover_link').forEach(function (el) {
    let table, id;
    for (const [attr, t] of Object.entries(typeMap)) {
      if (el.dataset[attr]) {
        table = t;
        id = el.dataset[attr];
        break;
      }
    }
    if (!table || !id) return;

    const popup = document.createElement('div');
    popup.className = 'illwikihover_popup';
    document.body.appendChild(popup);

    let loaded = false;

    function loadImage() {
      if (!loaded) {
        const img = document.createElement('img');
        img.src = `/api/${table}/${id}/screenshot`;
        img.alt = '';
        popup.appendChild(img);
        loaded = true;
      }
    }

    function clampPosition(x, y) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const rect = popup.getBoundingClientRect();
      const w = rect.width || popupWidth;
      const h = rect.height || 200;

      let left = x - w / 2;
      let top = y + 12;

      if (left < 8) left = 8;
      if (left + w > vw - 8) left = vw - w - 8;
      if (top + h > vh - 8) top = y - h - 12;
      if (top < 8) top = 8;

      popup.style.left = left + 'px';
      popup.style.top = top + 'px';
    }

    function showPopup() {
      popup.style.display = 'block';
    }

    function hidePopup() {
      popup.style.display = 'none';
    }

    if (isTouch) {
      el.addEventListener('click', function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        loadImage();
        showPopup();
        requestAnimationFrame(function () {
          clampPosition(ev.clientX, ev.clientY);
        });
      });
    } else {
      el.addEventListener('mouseenter', function (ev) {
        loadImage();
        showPopup();
        requestAnimationFrame(function () {
          clampPosition(ev.clientX, ev.clientY);
        });
      });

      el.addEventListener('mouseleave', function () {
        hidePopup();
      });
    }
  });

  if (isTouch) {
    document.addEventListener('click', function () {
      document.querySelectorAll('div.illwikihover_popup').forEach(function (p) {
        p.style.display = 'none';
      });
    });
  }
});
