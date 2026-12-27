/* ========================================
   내비게이션 및 스크롤 진행률
======================================== */

const nav = document.querySelector("nav");
const topButton = document.querySelector(".top-button");

const navSpace = document.createElement("div");

if (nav) {
  nav.after(navSpace);
}

function updateScroll() {
  if (nav) {
    const fixed = window.scrollY >= 240;

    nav.classList.toggle("fixed", fixed);

    navSpace.style.height = fixed ? "60px" : "0px";
  }

  const total = document.documentElement.scrollHeight - window.innerHeight;

  if (topButton) {
    const value = total > 0 ? (window.scrollY / total) * 100 : 0;

    const percent = Math.round(Math.max(0, Math.min(100, value))) + "%";

    topButton.style.setProperty("--progress", percent);

    topButton.dataset.percent = percent;
  }
}

window.addEventListener("scroll", updateScroll, {
  passive: true,
});

window.addEventListener("resize", updateScroll);

window.addEventListener("load", updateScroll);

updateScroll();

/* ========================================
   내비게이션 이동형 밑줄
======================================== */

const navList = document.querySelector("nav > ul");

if (navList) {
  const menus = navList.querySelectorAll("li > a");

  const underline = document.createElement("span");

  underline.classList.add("nav-underline");
  underline.setAttribute("aria-hidden", "true");

  navList.appendChild(underline);

  let activeMenu = null;

  function setMenuWidth() {
    menus.forEach(function (menu) {
      menu.parentElement.style.width = "";
    });

    const widths = Array.from(menus, function (menu) {
      return menu.getBoundingClientRect().width;
    });

    menus.forEach(function (menu, index) {
      menu.parentElement.style.width = widths[index] + "px";
    });
  }

  function moveUnderline(menu) {
    const menuRect = menu.getBoundingClientRect();
    const navRect = navList.getBoundingClientRect();

    const width = menuRect.width;
    const left = menuRect.left - navRect.left;

    underline.style.width = width + "px";

    underline.style.transform = "translateX(" + left + "px)";

    underline.classList.add("show");
  }

  setMenuWidth();

  document.fonts.ready.then(setMenuWidth);

  menus.forEach(function (menu) {
    menu.addEventListener("mouseenter", function () {
      activeMenu = menu;

      moveUnderline(menu);
    });

    menu.addEventListener("transitionend", function (event) {
      if (event.propertyName === "letter-spacing" && activeMenu === menu) {
        moveUnderline(menu);
      }
    });
  });

  navList.addEventListener("mouseleave", function () {
    activeMenu = null;

    underline.classList.remove("show");
  });

  window.addEventListener("resize", function () {
    setMenuWidth();

    if (activeMenu) {
      moveUnderline(activeMenu);
    }
  });
}

/* ========================================
   카테고리 마름모 및 장식선 생성
======================================== */

const titles = document.body.classList.contains("illustrator-page")
  ? []
  : document.querySelectorAll("section > h2");

titles.forEach(function (title) {
  const leftLine = document.createElement("span");

  const rightLine = document.createElement("span");

  leftLine.className = "title-line left";

  rightLine.className = "title-line right";

  leftLine.setAttribute("aria-hidden", "true");

  rightLine.setAttribute("aria-hidden", "true");

  title.prepend(leftLine);

  title.append(rightLine);

  title.classList.add("has-decoration");
});

/* ========================================
   스크롤 시 카테고리 장식선 등장
======================================== */

if ("IntersectionObserver" in window) {
  const titleObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("title-active");

          titleObserver.unobserve(entry.target);
        }
      });
    },

    {
      threshold: 0.3,
    },
  );

  titles.forEach(function (title) {
    titleObserver.observe(title);
  });
} else {
  titles.forEach(function (title) {
    title.classList.add("title-active");
  });
}

/* ========================================
   Illustrator 상세페이지 구분
======================================== */

const isIllustrator =
  document.body.classList.contains("illustrator-page") &&
  document.getElementById("illustrator-popup");

if (isIllustrator) {
  /* ========================================
       Illustrator 상세페이지 팝업
    ======================================== */

  const works = [...document.querySelectorAll(".art")];

  const modal = document.getElementById("illustrator-popup");

  const info = modal.querySelector(".info");

  const preview = modal.querySelector("img");

  let current = 0;

  /* 작품 정보 불러오기 */

  function displayWork(index) {
    current = (index + works.length) % works.length;

    const work = works[current];

    const caption = work.nextElementSibling;

    preview.src = work.href;

    preview.alt = work.querySelector("img").alt;

    info.querySelector("small").textContent =
      caption.querySelector("small").textContent;

    info.querySelector("h2").textContent =
      caption.querySelector("h3").textContent;

    info.querySelector("p").textContent =
      caption.querySelector("p").textContent;

    info.querySelector("span").textContent = current + 1 + " / " + works.length;

    modal.scrollTop = 0;
  }

  /* 이미지 클릭 시 팝업 열기 */

  works.forEach(function (work, index) {
    work.addEventListener("click", function (event) {
      if (
        !modal.showModal ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey
      ) {
        return;
      }

      event.preventDefault();

      displayWork(index);

      modal.showModal();

      document.body.classList.add("viewing");
    });
  });

  /* 닫기 버튼 */

  modal.querySelector(".close").onclick = function () {
    modal.close();
  };

  /* 이전 작품 */

  modal.querySelector(".prev").onclick = function () {
    displayWork(current - 1);
  };

  /* 다음 작품 */

  modal.querySelector(".next").onclick = function () {
    displayWork(current + 1);
  };

  /* 키보드 방향키 이동 */

  modal.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") {
      displayWork(current - 1);
    }

    if (event.key === "ArrowRight") {
      displayWork(current + 1);
    }
  });

  /* 팝업 외부 클릭 */

  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.close();
    }
  });

  /* 팝업 종료 */

  modal.addEventListener("close", function () {
    document.body.classList.remove("viewing");
  });
} else {
  /* ========================================
       기존 메인페이지 이미지 확대 팝업
    ======================================== */

  const popup = document.createElement("dialog");

  popup.className = "image-popup";

  popup.setAttribute("aria-label", "작품 확대 보기");

  popup.innerHTML = `

        <img alt="확대 이미지">

        <button
            type="button"
            class="popup-close"
            aria-label="닫기">
            ×
        </button>

        <button
            type="button"
            class="popup-prev"
            aria-label="이전 작품">
        </button>

        <button
            type="button"
            class="popup-next"
            aria-label="다음 작품">
        </button>

        <div class="popup-counter" aria-live="polite">

            <span class="current">01</span>

            <span class="slash">/</span>

            <span class="total">08</span>

        </div>

    `;

  document.body.appendChild(popup);

  const popupImage = popup.querySelector("img");

  const popupClose = popup.querySelector(".popup-close");

  const popupPrev = popup.querySelector(".popup-prev");

  const popupNext = popup.querySelector(".popup-next");

  const currentNumber = popup.querySelector(".current");

  const totalNumber = popup.querySelector(".total");

  let currentImages = [];

  let currentIndex = 0;

  let imageRequest = 0;

  /* ========================================
       작품 이미지 변경
    ======================================== */

  function showImage(index) {
    if (currentImages.length === 0) return;

    const count = currentImages.length;

    currentIndex = (index + count) % count;

    const image = currentImages[currentIndex];

    const request = ++imageRequest;

    currentNumber.textContent = String(currentIndex + 1).padStart(2, "0");

    totalNumber.textContent = String(count).padStart(2, "0");

    popupPrev.hidden = count === 1;

    popupNext.hidden = count === 1;

    const preview = new Image();

    preview.onload = function () {
      if (request !== imageRequest) return;

      const ratio = preview.naturalWidth / preview.naturalHeight;

      popupImage.style.width = "min(90vw, " + 90 * ratio + "vh)";

      popupImage.src = preview.src;

      popupImage.alt = image.alt || "확대 이미지";
    };

    preview.onerror = function () {
      if (request !== imageRequest) return;

      popupImage.removeAttribute("src");

      popupImage.alt = "이미지를 불러올 수 없습니다.";
    };

    preview.src = image.currentSrc || image.src;
  }

  /* ========================================
       작품 클릭 시 팝업 열기
    ======================================== */

  document.querySelectorAll("section .img-wrap").forEach(function (item) {
    item.addEventListener("click", function (event) {
      const image = item.querySelector("img");

      if (!image) return;

      event.preventDefault();

      const section = item.closest("section");

      currentImages = Array.from(section.querySelectorAll(".img-wrap img"));

      currentIndex = currentImages.indexOf(image);

      if (currentIndex === -1) return;

      popupImage.removeAttribute("src");

      popupImage.alt = "";

      popup.showModal();

      document.body.classList.add("popup-open");

      showImage(currentIndex);
    });
  });

  /* 이전 작품 */

  popupPrev.addEventListener("click", function () {
    showImage(currentIndex - 1);
  });

  /* 다음 작품 */

  popupNext.addEventListener("click", function () {
    showImage(currentIndex + 1);
  });

  /* 키보드 방향키 */

  document.addEventListener("keydown", function (event) {
    if (!popup.open) return;

    if (currentImages.length <= 1) return;

    if (event.key === "ArrowLeft") {
      event.preventDefault();

      showImage(currentIndex - 1);
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();

      showImage(currentIndex + 1);
    }
  });

  /* 닫기 버튼 */

  popupClose.addEventListener("click", function () {
    popup.close();
  });

  /* 외부 클릭 시 닫기 */

  popup.addEventListener("click", function (event) {
    if (event.target === popup) {
      popup.close();
    }
  });

  /* 팝업 종료 및 스크롤 복구 */

  popup.addEventListener("close", function () {
    imageRequest++;

    document.body.classList.remove("popup-open");

    popupImage.removeAttribute("src");

    currentImages = [];

    currentIndex = 0;
  });
}

/* ========================================
   네비 클릭 시 카테고리 제목 강조
======================================== */

const categoryLinks = document.querySelectorAll('nav a[href^="#"]');

let categoryObserver;

categoryLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    const id = link.getAttribute("href").slice(1);

    const section = document.getElementById(id);

    if (!section) return;

    const title = section.querySelector("h2");

    if (!title) return;

    if (categoryObserver) {
      categoryObserver.disconnect();
    }

    categoryObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.intersectionRatio >= 0.8) {
            title.classList.remove("category-focus");

            void title.offsetWidth;

            title.classList.add("category-focus");

            observer.disconnect();
          }
        });
      },

      {
        threshold: 0.8,
      },
    );

    categoryObserver.observe(title);

    title.onanimationend = function (event) {
      if (event.animationName === "categoryFocus") {
        title.classList.remove("category-focus");
      }
    };
  });
});

/* ========================================
   Illustrator 휠 확대 및 마우스 드래그
======================================== */

(() => {
  const popup = document.getElementById("illustrator-popup");

  if (!popup) return;

  const image = popup.querySelector(".picture img");

  /* 기본 이미지 끌기 방지 */

  image.draggable = false;

  image.parentElement.style.overflow = "hidden";

  image.style.transformOrigin = "center";

  /* 초기값 */

  let scale = 1;

  let x = 0;

  let y = 0;

  let drag = null;

  /* ========================================
       이미지 위치 및 확대 적용
    ======================================== */

  function render() {
    const maxX = (image.offsetWidth * (scale - 1)) / 2;

    const maxY = (image.offsetHeight * (scale - 1)) / 2;

    /* 이미지 이동 범위 제한 */

    x = Math.max(-maxX, Math.min(maxX, x));

    y = Math.max(-maxY, Math.min(maxY, y));

    /* 확대 및 이동 적용 */

    image.style.transform =
      scale === 1 ? "" : `translate(${x}px, ${y}px) scale(${scale})`;

    /* 마우스 커서 변경 */

    image.style.cursor = drag ? "grabbing" : scale > 1 ? "grab" : "zoom-in";
  }

  /* ========================================
       드래그 종료
    ======================================== */

  function stopDrag() {
    if (!drag) return;

    const id = drag.id;

    drag = null;

    if (image.hasPointerCapture(id)) {
      image.releasePointerCapture(id);
    }

    render();
  }

  /* ========================================
       확대 및 위치 초기화
    ======================================== */

  function resetZoom() {
    stopDrag();

    scale = 1;

    x = 0;

    y = 0;

    render();
  }

  /* ========================================
       마우스 휠 확대 및 축소
    ======================================== */

  image.addEventListener(
    "wheel",
    function (event) {
      if (!popup.open || !event.deltaY || event.ctrlKey) {
        return;
      }

      event.preventDefault();

      /* 드래그 중 휠 확대 방지 */

      if (drag) return;

      /* 최소 1배 / 최대 5배 */

      const next = Math.min(
        5,
        Math.max(
          1,

          event.deltaY < 0 ? scale * 1.2 : scale / 1.2,
        ),
      );

      /* 원본 크기로 복귀 */

      if (next <= 1.00001) {
        resetZoom();

        return;
      }

      /* 마우스 위치를 중심으로 확대 */

      const rect = image.getBoundingClientRect();

      const factor = next / scale - 1;

      x -= (event.clientX - rect.left - rect.width / 2) * factor;

      y -= (event.clientY - rect.top - rect.height / 2) * factor;

      scale = next;

      render();
    },
    { passive: false },
  );

  /* ========================================
       마우스 왼쪽 버튼을 누르면 드래그 시작
    ======================================== */

  image.addEventListener("pointerdown", function (event) {
    if (
      scale <= 1 ||
      event.button !== 0 ||
      drag ||
      event.pointerType !== "mouse"
    ) {
      return;
    }

    event.preventDefault();

    image.setPointerCapture(event.pointerId);

    drag = {
      id: event.pointerId,

      left: event.clientX - x,

      top: event.clientY - y,
    };

    render();
  });

  /* ========================================
       버튼을 누르고 있을 때만 이미지 이동
    ======================================== */

  image.addEventListener("pointermove", function (event) {
    if (!drag || event.pointerId !== drag.id) {
      return;
    }

    if (!(event.buttons & 1)) {
      stopDrag();

      return;
    }

    x = event.clientX - drag.left;

    y = event.clientY - drag.top;

    render();
  });

  /* ========================================
       마우스 버튼을 놓으면 이동 종료
    ======================================== */

  ["pointerup", "pointercancel", "lostpointercapture"].forEach(function (type) {
    image.addEventListener(type, function (event) {
      if (drag && event.pointerId === drag.id) {
        stopDrag();
      }
    });
  });

  /* ========================================
       ESC 팝업 닫기
    ======================================== */

  popup.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      event.preventDefault();

      popup.close();
    }
  });

  /* ========================================
        다른 작품으로 이동 시 확대 초기화
     ======================================== */

  const observer = new MutationObserver(resetZoom);

  observer.observe(image, {
    attributes: true,

    attributeFilter: ["src"],
  });

  /* 팝업 닫을 때 초기화 */

  popup.addEventListener("close", resetZoom);

  /* 브라우저 포커스 해제 시 드래그 종료 */

  window.addEventListener("blur", stopDrag);

  /* 브라우저 크기 변경 시 초기화 */

  window.addEventListener("resize", resetZoom);
})();

/* ========================================
   메인 Illustrator 전용 확대 팝업
======================================== */

(() => {
  const gallery = document.querySelector("#Illustrator .ill-gallery");

  const modal = document.getElementById("ill-modal");

  if (!gallery || !modal) return;

  /* 작품 목록 */

  const items = Array.from(gallery.querySelectorAll(".ill-item"));

  /* 팝업 요소 */

  const image = document.getElementById("ill-image");

  const title = document.getElementById("ill-title");

  const category = document.getElementById("ill-category");

  const description = document.getElementById("ill-text");

  const count = document.getElementById("ill-count");

  const prev = document.getElementById("ill-prev");

  const next = document.getElementById("ill-next");

  const close = modal.querySelector(".ill-close");

  const picture = modal.querySelector(".ill-picture");

  const info = modal.querySelector(".ill-info");

  /* 현재 작품 번호 */

  let currentIndex = 0;

  /* 이미지 확대 설정 */

  let scale = 1;

  const minScale = 1;
  const maxScale = 5;

  /* 이미지 이동 위치 */

  let positionX = 0;
  let positionY = 0;

  /* 드래그 설정 */

  let dragging = false;

  let startX = 0;
  let startY = 0;

  let pointerId = null;

  /* 이미지 불러오기 순서 */

  let requestId = 0;

  /* 이미지 기본 드래그 방지 */

  image.draggable = false;

  /* ========================================
       이미지 확대 및 위치 적용
    ======================================== */

  function updateImage() {
    const maxX = Math.max(
      0,
      (image.offsetWidth * scale - picture.clientWidth) / 2,
    );

    const maxY = Math.max(
      0,
      (image.offsetHeight * scale - picture.clientHeight) / 2,
    );

    positionX = Math.max(-maxX, Math.min(maxX, positionX));

    positionY = Math.max(-maxY, Math.min(maxY, positionY));

    image.style.transform = `translate(${positionX}px, ${positionY}px)
             scale(${scale})`;

    image.classList.toggle("zoomed", scale > 1);

    image.classList.toggle("dragging", dragging);
  }

  /* ========================================
       드래그 종료
    ======================================== */

  function stopDrag() {
    dragging = false;

    if (pointerId !== null && image.hasPointerCapture(pointerId)) {
      image.releasePointerCapture(pointerId);
    }

    pointerId = null;

    image.classList.remove("dragging");
  }

  /* ========================================
       이미지 확대 초기화
    ======================================== */

  function resetImage() {
    stopDrag();

    scale = 1;

    positionX = 0;
    positionY = 0;

    updateImage();
  }

  /* ========================================
       작품 정보 변경
    ======================================== */

  function showWork(index) {
    if (items.length === 0) return;

    /* 마지막 작품에서 첫 작품으로 순환 */

    currentIndex = (index + items.length) % items.length;

    const item = items[currentIndex];

    const thumbnail = item.querySelector("img");

    const currentRequest = ++requestId;

    /* 확대 상태 초기화 */

    resetImage();

    /* 작품명 */

    title.textContent = item.dataset.title || "";

    /* 디자인 분야 */

    category.textContent = item.dataset.category || "";

    /* 제작 의도 */

    description.textContent = item.dataset.description || "";

    /* 현재 작품 번호 */

    count.textContent =
      String(currentIndex + 1).padStart(2, "0") +
      " / " +
      String(items.length).padStart(2, "0");

    /* 이미지 대체 텍스트 */

    image.alt = thumbnail.alt;

    /* 썸네일 먼저 표시 */

    image.src = thumbnail.src;

    /* 고화질 이미지 불러오기 */

    const largeImage = new Image();

    largeImage.onload = function () {
      if (currentRequest !== requestId) return;

      image.src = largeImage.src;
    };

    /* 고화질 이미지 오류 시 썸네일 유지 */

    largeImage.onerror = function () {
      if (currentRequest !== requestId) return;

      image.src = thumbnail.src;
    };

    largeImage.src = item.dataset.large || thumbnail.src;

    /* 팝업 스크롤 초기화 */

    modal.scrollTop = 0;

    info.scrollTop = 0;
  }

  /* ========================================
       작품 클릭 시 팝업 열기
    ======================================== */

  items.forEach(function (item, index) {
    item.addEventListener("click", function () {
      if (!modal.open) {
        modal.showModal();
      }

      document.body.classList.add("ill-open");

      showWork(index);
    });
  });

  /* ========================================
       이전 작품
    ======================================== */

  prev.addEventListener("click", function () {
    showWork(currentIndex - 1);
  });

  /* ========================================
       다음 작품
    ======================================== */

  next.addEventListener("click", function () {
    showWork(currentIndex + 1);
  });

  /* ========================================
       닫기 버튼
    ======================================== */

  close.addEventListener("click", function () {
    modal.close();
  });

  /* ========================================
       팝업 외부 클릭 시 닫기
    ======================================== */

  modal.addEventListener("click", function (event) {
    if (event.target === modal) {
      modal.close();
    }
  });

  /* ========================================
       키보드 방향키 및 ESC
    ======================================== */

  modal.addEventListener("keydown", function (event) {
    if (!modal.open) return;

    /* ESC 닫기 */

    if (event.key === "Escape") {
      event.preventDefault();

      modal.close();
    }

    /* 왼쪽 방향키 */

    if (event.key === "ArrowLeft") {
      event.preventDefault();

      showWork(currentIndex - 1);
    }

    /* 오른쪽 방향키 */

    if (event.key === "ArrowRight") {
      event.preventDefault();

      showWork(currentIndex + 1);
    }
  });

  /* ========================================
       마우스 휠 확대 및 축소
    ======================================== */

  image.addEventListener(
    "wheel",
    function (event) {
      if (!modal.open) return;

      if (event.ctrlKey) return;

      event.preventDefault();

      if (dragging || event.deltaY === 0) return;

      const previousScale = scale;

      /* 확대 */

      if (event.deltaY < 0) {
        scale *= 1.2;
      } else {
        /* 축소 */
        scale /= 1.2;
      }

      /* 최대 최소 배율 제한 */

      scale = Math.max(minScale, Math.min(maxScale, scale));

      /* 원래 크기로 돌아오면 위치 초기화 */

      if (scale <= 1.00001) {
        resetImage();

        return;
      }

      /* 마우스 위치 기준 확대 */

      const rect = image.getBoundingClientRect();

      const mouseX = event.clientX - rect.left - rect.width / 2;

      const mouseY = event.clientY - rect.top - rect.height / 2;

      const ratio = scale / previousScale;

      positionX -= mouseX * (ratio - 1);

      positionY -= mouseY * (ratio - 1);

      updateImage();
    },
    {
      passive: false,
    },
  );

  /* ========================================
       마우스 왼쪽 버튼 드래그 시작
    ======================================== */

  image.addEventListener("pointerdown", function (event) {
    if (scale <= 1) return;

    if (event.button !== 0) return;

    if (event.pointerType !== "mouse") return;

    if (dragging) return;

    event.preventDefault();

    dragging = true;

    pointerId = event.pointerId;

    startX = event.clientX - positionX;

    startY = event.clientY - positionY;

    image.setPointerCapture(pointerId);

    image.classList.add("dragging");
  });

  /* ========================================
       드래그 중 이미지 이동
    ======================================== */

  image.addEventListener("pointermove", function (event) {
    if (!dragging) return;

    if (event.pointerId !== pointerId) return;

    /* 마우스 버튼을 놓으면 이동 종료 */

    if (!(event.buttons & 1)) {
      stopDrag();

      return;
    }

    positionX = event.clientX - startX;

    positionY = event.clientY - startY;

    updateImage();
  });

  /* ========================================
       마우스 버튼 해제
    ======================================== */

  image.addEventListener("pointerup", stopDrag);

  image.addEventListener("pointercancel", stopDrag);

  image.addEventListener("lostpointercapture", stopDrag);

  /* 이미지 불러오기 완료 */

  image.addEventListener("load", updateImage);

  /* ========================================
       팝업 종료 시 초기화
    ======================================== */

  modal.addEventListener("close", function () {
    requestId++;

    resetImage();

    document.body.classList.remove("ill-open");

    image.removeAttribute("src");

    image.alt = "";
  });

  /* 브라우저 포커스 해제 */

  window.addEventListener("blur", stopDrag);

  /* 브라우저 크기 변경 */

  window.addEventListener("resize", function () {
    if (modal.open) {
      resetImage();
    }
  });
})();

/* ========================================
   Web 실제 포트폴리오 미리보기
======================================== */

(() => {
  const cover = document.querySelector("#Web .portfolio-preview");

  if (!cover) return;

  /* 현재 페이지가 미리보기인지 확인 */

  const params = new URLSearchParams(window.location.search);

  /* 미리보기 내부의 무한 반복 방지 */

  if (params.get("preview") === "1") {
    document.querySelectorAll('a[href^="pages/"]').forEach(function (link) {
      link.target = "_top";
    });

    return;
  }

  /* 홈페이지 미리보기 박스 생성 */

  const box = document.createElement("div");

  box.className = "web-live-box";

  /* 실제 홈페이지 불러오기 */

  const frame = document.createElement("iframe");

  frame.src = "index.html?preview=1";

  frame.title = "엄민준 포트폴리오 전체 미리보기";

  frame.loading = "lazy";

  frame.className = "web-live-frame";

  /* 기존 목업 교체 */

  box.append(frame);

  cover.replaceWith(box);
})();

(() => {
  function startPhotoshop() {
    const detail = document.getElementById("ps-collection");
    const section = document.getElementById("Photoshop");
    const host =
      detail ||
      section?.querySelector("#ps-main,#ps-gallery,.home-photoshop") ||
      document.getElementById("ps-main");
    if (!host) return;
    initMain(host, (detail ? "../" : "") + "image/Photoshop/", Boolean(detail));
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", startPhotoshop, {
      once: true,
    });
  else startPhotoshop();
  function initMain(host, img, detail) {
    /* ========================================
           작품 정보 및 이미지 설정
        ======================================== */

    const mainWorks = [
      {
        title: "Double Exposure",

        description:
          "인물 이미지의 중첩과 명암 대비를 활용하여 영화 포스터 특유의 분위기와 긴장감을 표현했습니다.",

        tags: ["이미지 합성", "레이어 마스크", "색상 보정"],

        original: ["movie.webp"],

        result: ["movie-original-title-free.webp"],
      },

      {
        title: "Motion Blur",

        description:
          "피사체의 형태를 유지하면서 배경에 움직임을 부여하여 속도감을 표현한 작업입니다.",

        tags: ["모션블러", "이미지 합성", "타이포그래피"],

        original: ["speed1.webp"],

        result: ["speed.webp"],
      },

      {
        title: "Product Advertising",

        description:
          "독수리와 카메라 이미지를 활용하여 제품의 특징을 시각적으로 전달하는 광고 디자인입니다.",

        tags: ["광고 디자인", "이미지 합성", "타이포그래피"],

        original: ["camera.webp", "eagle.webp"],

        result: ["nikon.webp"],
      },
    ];

    /* ========================================
           메인 작품 카드 생성
        ======================================== */

    if (detail)
      mainWorks.push({
        title: "Photo Compositing",
        description:
          "구름 이미지와 텍스트를 자연스럽게 배치하여 공간감과 입체감을 표현한 작업입니다.",
        tags: ["레이어 마스크", "텍스트", "이미지 합성"],
        original: ["cloud.webp"],
        result: ["nice-day.webp"],
      });
    if (detail) [mainWorks[1], mainWorks[2]] = [mainWorks[2], mainWorks[1]];
    if (!detail) host.id = "ps-main";
    host.replaceChildren();
    let grid = host;
    mainWorks.forEach((work, i) => {
      if (detail && i % 2 === 0) {
        const heading = document.createElement("h3");
        heading.textContent =
          i === 0 ? "인물과 제품 합성" : "모션블러와 타이포그래피";
        grid = document.createElement("div");
        grid.className = "ps-work-grid";
        host.append(heading, grid);
      }
      const card = document.createElement("button");
      card.type = "button";
      card.dataset.psWork = i;
      card.setAttribute("aria-haspopup", "dialog");
      card.innerHTML = `<img src="${img + work.result[0]}" alt="${work.title}"><b>${work.title}</b>`;
      grid.append(card);
    });
    /* 현재 페이지의 Photoshop 팝업만 사용 */
    document
      .querySelectorAll("#ps-preview, #ps-final-popup, #home-ps-modal")
      .forEach((node) => node.remove());
    let modal = document.getElementById("ps-preview");

    if (!modal) {
      modal = document.createElement("dialog");

      modal.id = "ps-preview";

      document.body.append(modal);
    }

    modal.setAttribute("aria-labelledby", "ps-name");

    /* ========================================
           작품 확대 팝업 구성
        ======================================== */

    modal.innerHTML = `

        <div class="ps-panel">

            <button
                type="button"
                class="ps-main-close"
                aria-label="닫기">
                ×
            </button>


            <!-- 왼쪽 작품 이미지 -->

            <div class="ps-art"></div>


            <!-- 오른쪽 작품 설명 -->

            <div class="ps-copy">

                <strong>PHOTOSHOP</strong>

                <h3 id="ps-name"></h3>

                <p class="ps-main-description"></p>


                <!-- 사용 기능 태그 -->

                <div class="ps-main-tags"></div>


                <!-- 원본 / 작업물 -->

                <div class="ps-main-tabs">

                    <button
                        type="button"
                        class="ps-main-original">
                        원본
                    </button>

                    <button
                        type="button"
                        class="ps-main-result active">
                        작업물
                    </button>

                </div>


                <!-- 이전 / 다음 작품 -->

                <div class="ps-pages">

                    <button type="button" class="ps-main-prev">
                        ← 이전
                    </button>

                    <span></span>

                    <button type="button" class="ps-main-next">
                        다음 →
                    </button>

                </div>

            </div>

        </div>

    `;

    /* ========================================
           팝업 요소 선택
        ======================================== */

    const visual = modal.querySelector(".ps-art");

    const title = modal.querySelector("#ps-name");

    const description = modal.querySelector(".ps-main-description");

    const tags = modal.querySelector(".ps-main-tags");

    const originalBtn = modal.querySelector(".ps-main-original");

    const resultBtn = modal.querySelector(".ps-main-result");

    const prevBtn = modal.querySelector(".ps-main-prev");

    const nextBtn = modal.querySelector(".ps-main-next");

    const closeBtn = modal.querySelector(".ps-main-close");

    const counter = modal.querySelector(".ps-pages span");

    let currentIndex = 0;

    let oldOverflow = "";

    /* ========================================
           원본 및 작업물 이미지 전환
        ======================================== */

    function changeImage(type) {
      const work = mainWorks[currentIndex];

      const images = work[type];

      visual.replaceChildren();

      /* 니콘 원본 이미지 2개 구분 */

      visual.classList.toggle(
        "ps-multiple-images",

        images.length > 1,
      );

      images.forEach((file) => {
        const image = document.createElement("img");

        image.src = img + file;

        image.alt = work.title + (type === "original" ? " 원본" : " 작업물");

        visual.append(image);
      });

      /* 선택 버튼 활성화 */

      originalBtn.classList.toggle("active", type === "original");

      resultBtn.classList.toggle("active", type === "result");

      originalBtn.setAttribute("aria-pressed", String(type === "original"));

      resultBtn.setAttribute("aria-pressed", String(type === "result"));
    }

    /* ========================================
           작품 설명 및 태그 표시
        ======================================== */

    function showWork(index) {
      currentIndex = (index + mainWorks.length) % mainWorks.length;

      const work = mainWorks[currentIndex];

      /* 작품 제목 */

      title.textContent = work.title;

      /* 작품 설명 */

      description.textContent = work.description;

      /* 사용 기능 태그 */

      tags.innerHTML = work.tags.map((tag) => `<span>${tag}</span>`).join("");

      /* 작품 번호 */

      counter.textContent =
        String(currentIndex + 1).padStart(2, "0") +
        " / " +
        String(mainWorks.length).padStart(2, "0");

      /* 항상 작업물 먼저 표시 */

      changeImage("result");
    }

    /* ========================================
           팝업 열기
        ======================================== */

    function openWork(index) {
      showWork(index);

      if (!modal.open) {
        oldOverflow = document.documentElement.style.overflow;

        modal.showModal();

        document.documentElement.style.overflow = "hidden";
      }

      modal.scrollTop = 0;
    }

    /* ========================================
           원본 버튼
        ======================================== */

    originalBtn.onclick = function () {
      changeImage("original");
    };

    /* ========================================
           작업물 버튼
        ======================================== */

    resultBtn.onclick = function () {
      changeImage("result");
    };

    /* ========================================
           이전 작품
        ======================================== */

    prevBtn.onclick = function () {
      showWork(currentIndex - 1);
    };

    /* ========================================
           다음 작품
        ======================================== */

    nextBtn.onclick = function () {
      showWork(currentIndex + 1);
    };

    /* ========================================
           팝업 닫기
        ======================================== */

    closeBtn.onclick = function () {
      modal.close();
    };

    modal.onclick = function (event) {
      if (event.target === modal) {
        modal.close();
      }
    };

    /* ========================================
           키보드 방향키 이동
        ======================================== */

    modal.onkeydown = function (event) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();

        event.stopPropagation();

        showWork(currentIndex - 1);
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();

        event.stopPropagation();

        showWork(currentIndex + 1);
      }
    };

    /* ========================================
           팝업 종료 시 스크롤 복구
        ======================================== */

    modal.onclose = function () {
      document.documentElement.style.overflow = oldOverflow;
    };

    host.addEventListener(
      "click",
      (event) => {
        const card = event.target.closest("button[data-ps-work]");
        if (!card || !host.contains(card)) return;
        event.preventDefault();
        event.stopPropagation();
        openWork(Number(card.dataset.psWork));
      },
      true,
    );
  }
})();



/* ========================================
   FIGMA 모바일 주문 서비스
======================================== */

(() => {
  const root = document.querySelector(".figma-order");

  if (!root) return;

  // ========================================
  // 이미지 경로
  // ========================================

  const imagePath = new URL("../image/Figma/", document.currentScript.src);

  function image(name) {
    return new URL(encodeURIComponent(name), imagePath).href;
  }

  // ========================================
  // 상품 정보
  // ========================================

  const products = [
    {
      name: "후레쉬크림샌드빵",
      price: 4800,
      img: "#image1.png",
      description:
        "부드럽고 달콤한 크림을 먹기 좋은 크기로 샌드한 간식용 후레쉬크림샌드빵",
    },

    {
      name: "갈릭고구마페스츄리",
      price: 3800,
      img: "#image2.png",
      description:
        "겹겹이 바삭한 페스츄리에 달콤한 고구마 앙금과 마늘 풍미를 더한 빵",
    },

    {
      name: "흑임자베이글",
      price: 6000,
      img: "#image3.png",
      description: "고소한 흑임자의 풍미를 담은 쫄깃한 베이글",
    },

    {
      name: "카페모카빵",
      price: 4500,
      img: "#image4.png",
      description: "커피의 향과 달콤한 풍미를 담은 카페모카빵",
    },
  ];

  // ========================================
  // 1~4번 화면이 공유하는 수량
  // ========================================

  const storageKey = "figma-order-quantity";

  let quantity = [0, 0, 0, 0];

  let paid = false;

  let orderNumber = 17;

  // ========================================
  // 메인과 상세페이지 주문 정보 공유
  // ========================================

  function loadOrder() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey));

      if (
        saved &&
        Array.isArray(saved.quantity) &&
        saved.quantity.length === products.length &&
        saved.quantity.every((n) => Number.isInteger(n) && n >= 0 && n <= 9)
      ) {
        quantity = saved.quantity;

        paid = saved.paid === true;

        if (Number.isInteger(saved.orderNumber) && saved.orderNumber > 0) {
          orderNumber = saved.orderNumber;
        }
      }
    } catch (error) {
      console.warn(error);
    }
  }

  function saveOrder() {
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          quantity,
          paid,
          orderNumber,
        }),
      );
    } catch (error) {
      console.warn(error);
    }
  }

  loadOrder();

  // ========================================
  // 가격 표시
  // ========================================

  function won(price) {
    return price.toLocaleString("ko-KR") + "원";
  }

  // ========================================
  // 수량 조절 버튼
  // 1번, 2번 모두 동일한 상품 번호 사용
  // ========================================

  function countButton(index) {
    return `

            <div class="fg-count">

                <button
                    type="button"
                    data-index="${index}"
                    data-change="-1"
                    aria-label="${products[index].name} 수량 감소">

                    −

                </button>

                <output data-quantity="${index}">
                    ${quantity[index]}
                </output>

                <button
                    type="button"
                    class="fg-plus"
                    data-index="${index}"
                    data-change="1"
                    aria-label="${products[index].name} 수량 증가">

                    +

                </button>

            </div>

        `;
  }

  // ========================================
  // 01. 메뉴 목록
  // ========================================

  const menuHTML = products
    .map(
      (product, index) => `

        <div class="fg-product">

            <img
                src="${image(product.img)}"
                alt="${product.name}">

            <div class="fg-product-info">

                <h4>${product.name}</h4>

                <p>${product.description}</p>

                <div class="fg-row">

                    <strong class="fg-price">
                        ${won(product.price)}
                    </strong>

                    ${countButton(index)}

                </div>

            </div>

        </div>

    `,
    )
    .join("");

  // ========================================
  // 02. 장바구니 목록
  // ========================================

  const cartHTML = products
    .map(
      (product, index) => `

        <div class="fg-cart-item">

            <img
                src="${image(product.img)}"
                alt="${product.name}">

            <div class="fg-cart-info">

                <h4>${product.name}</h4>

                <div class="fg-row">

                    ${countButton(index)}

                    <small>
                        개당 ${won(product.price)}
                    </small>

                </div>

            </div>

        </div>

    `,
    )
    .join("");

  // ========================================
  // 공통 매장 정보
  // ========================================

  const shopHTML = `

        <div class="fg-shop">

            <h4>단짠 베이커리 상무점</h4>

            <p>매장 픽업 · 픽업 비용 무료</p>

        </div>

    `;

  // ========================================
  // 공통 합계
  // ========================================

  const totalHTML = `

        <div class="fg-total">

            <span>총 금액</span>

            <strong data-total>0원</strong>

        </div>

    `;

  // ========================================
  // 모바일 4개 화면 생성
  // ========================================

  root.innerHTML = `

        <!-- 01. 메뉴 선택 -->

        <div class="fg-stage" data-stage="1">

            <div class="fg-phone">

                <div class="fg-header">

                    <span class="fg-back">←</span>

                    단짠 베이커리 상무점

                </div>

                <div class="fg-body">

                    <img
                        class="fg-store-image"
                        src="${image("#headerimage.png")}"
                        alt="단짠 베이커리 매장">

                    <div class="fg-store">

                        <h3>단짠 베이커리</h3>

                        <p>
                            <span class="fg-star">★</span>
                            4.5 &nbsp; 방문자 리뷰 15
                            &nbsp; 블로그 리뷰 10
                        </p>

                    </div>

                    <div class="fg-icons">

                        <span><b>☎</b>전화</span>

                        <span><b>▤</b>문의</span>

                        <span><b>☆</b>찜하기</span>

                        <span><b>↗</b>공유</span>

                    </div>

                    <div class="fg-tabs">

                        <span>홈</span>

                        <span>소식</span>

                        <strong>메뉴</strong>

                        <span>리뷰</span>

                        <span>사진</span>

                        <span>정보</span>

                    </div>

                    ${menuHTML}

                </div>

                <div class="fg-bottom">

                    <button
                        class="fg-light"
                        data-action="cart">

                        장바구니 담기

                    </button>

                    <button data-action="buy">

                        바로 구매

                    </button>

                </div>

            </div>

        </div>


        <!-- 02. 장바구니 -->

        <div class="fg-stage" data-stage="2">

            <div class="fg-phone">

                <div class="fg-header">

                    <button
                        class="fg-back"
                        data-action="menu">

                        ←

                    </button>

                    장바구니

                </div>

                <div class="fg-body">

                    ${shopHTML}

                    ${cartHTML}

                    <div class="fg-notice">

                        수량이 0개인 메뉴는 결제에서 제외됩니다.

                    </div>

                    ${totalHTML}

                    <p class="fg-caption">

                        메뉴로 돌아가 다른 상품을 추가할 수 있어요.

                    </p>

                </div>

                <div class="fg-bottom">

                    <button
                        class="fg-light"
                        data-action="menu">

                        메뉴 추가

                    </button>

                    <button data-action="buy">

                        주문하기

                    </button>

                </div>

            </div>

        </div>


        <!-- 03. 주문 및 결제 -->

        <div class="fg-stage" data-stage="3">

            <div class="fg-phone">

                <div class="fg-header">

                    <button
                        class="fg-back"
                        data-action="cart">

                        ←

                    </button>

                    주문 · 결제

                </div>

                <div class="fg-body">

                    ${shopHTML}

                    <div class="fg-order-list"></div>

                    <div class="fg-notice">

                        결제 수단
                        &nbsp;&nbsp; 신용 · 체크카드
                        &nbsp;&nbsp; ✓

                    </div>

                    ${totalHTML}

                    <p class="fg-caption">

                        모의 결제로 실제 비용은 청구되지 않아요.

                    </p>

                </div>

                <div class="fg-bottom">

                    <button data-action="pay">

                        모의 결제하기

                    </button>

                </div>

            </div>

        </div>


        <!-- 04. 주문 완료 -->

        <div class="fg-stage" data-stage="4">

            <div class="fg-phone">

                <div class="fg-header">

                    단짠 베이커리

                </div>

                <div class="fg-body">

                    <div class="fg-result" aria-live="polite">

                        <div class="fg-check">···</div>

                        <h3 class="fg-result-title">
                            결제 대기 중
                        </h3>

                        <p class="fg-result-text">
                            결제 후 픽업 번호가 표시돼요.
                        </p>

                        <div class="fg-ticket">

                            픽업 번호

                            <strong class="fg-number">
                                —
                            </strong>

                            단짠 베이커리 상무점

                        </div>

                    </div>

                    ${totalHTML}

                    <p class="fg-caption">

                        포트폴리오 체험용 모의 주문입니다.

                    </p>

                </div>

                <div class="fg-bottom">

                    <button data-action="reset">

                        메뉴로 돌아가기

                    </button>

                </div>

            </div>

        </div>

    `;

  // ========================================
  // 핵심 기능
  // 1번, 2번, 3번, 4번 동시 업데이트
  // ========================================

  function updateOrder() {
    let total = 0;

    // 상품별 수량 동기화

    products.forEach((product, index) => {
      const count = quantity[index];

      total += product.price * count;

      // 같은 상품 번호를 가진
      // 1번과 2번의 모든 수량을 함께 변경

      root.querySelectorAll(`[data-quantity="${index}"]`).forEach((output) => {
        output.textContent = count;
      });

      // 0개 미만, 9개 초과 차단

      root.querySelectorAll(`[data-index="${index}"]`).forEach((button) => {
        const change = Number(button.dataset.change);

        button.disabled = paid || count + change < 0 || count + change > 9;
      });
    });

    // ========================================
    // 2번, 3번, 4번 총금액 동시 변경
    // ========================================

    root.querySelectorAll("[data-total]").forEach((element) => {
      element.textContent = won(total);
    });

    // ========================================
    // 3번 주문 상품 실시간 업데이트
    // ========================================

    const orderList = root.querySelector(".fg-order-list");

    orderList.innerHTML = products
      .map((product, index) => {
        const count = quantity[index];

        if (count === 0) return "";

        return `

                    <div class="fg-order-item">

                        <span>

                            ${product.name} × ${count}

                        </span>

                        <strong>

                            ${won(product.price * count)}

                        </strong>

                    </div>

                `;
      })
      .join("");

    // ========================================
    // 4번 주문 완료 상태
    // ========================================

    root.querySelector(".fg-check").textContent = paid ? "✓" : "···";

    root.querySelector(".fg-result-title").textContent = paid
      ? "결제가 완료됐어요"
      : "결제 대기 중";

    root.querySelector(".fg-result-text").textContent = paid
      ? "매장에서 픽업 번호를 보여주세요."
      : "결제 후 픽업 번호가 표시돼요.";

    root.querySelector(".fg-number").textContent = paid
      ? "A " + orderNumber
      : "—";

    // ========================================
    // 주문 버튼 상태
    // ========================================

    root
      .querySelectorAll('[data-action="buy"], [data-action="pay"]')
      .forEach((button) => {
        button.disabled = total === 0 || paid;
      });

    root.querySelector('.fg-bottom [data-action="cart"]').disabled =
      total === 0 || paid;

    root.querySelector('[data-action="pay"]').textContent = paid
      ? "결제 완료"
      : "모의 결제하기";

    // 현재 상태 저장

    saveOrder();
  }

  // ========================================
  // 단계 이동
  // ========================================

  function moveStage(number) {
    const stage = root.querySelector(`[data-stage="${number}"]`);

    if (!stage) return;

    const rect = stage.getBoundingClientRect();

    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      stage.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }

    const phone = stage.querySelector(".fg-phone");

    phone.setAttribute("tabindex", "-1");

    phone.focus({
      preventScroll: true,
    });
  }

  // ========================================
  // 클릭 이벤트
  // ========================================

  root.addEventListener("click", function (event) {
    // 기존 포트폴리오 확대 팝업으로 전달 방지

    event.stopPropagation();

    const button = event.target.closest("button");

    if (!button || button.disabled) return;

    // ========================================
    // 수량 변경
    // ========================================

    if (button.hasAttribute("data-index")) {
      if (paid) return;

      const index = Number(button.dataset.index);

      const change = Number(button.dataset.change);

      // 클릭한 상품만 변경

      quantity[index] = Math.max(
        0,

        Math.min(
          9,

          quantity[index] + change,
        ),
      );

      // 4개 화면 즉시 동기화

      updateOrder();

      return;
    }

    // ========================================
    // 하단 버튼
    // ========================================

    const action = button.dataset.action;

    switch (action) {
      case "cart":
        updateOrder();

        moveStage(2);

        break;

      case "buy":
        updateOrder();

        moveStage(3);

        break;

      case "menu":
        moveStage(1);

        break;

      case "pay":
        if (!quantity.some((count) => count > 0)) {
          return;
        }

        paid = true;

        updateOrder();

        moveStage(4);

        break;

      case "reset":
        if (paid) {
          quantity.fill(0);

          paid = false;

          orderNumber++;
        }

        updateOrder();

        moveStage(1);

        break;
    }
  });

  // ========================================
  // 메인 및 상세페이지 뒤로 가기 연동
  // ========================================

  window.addEventListener("pageshow", function () {
    loadOrder();

    updateOrder();
  });

  // 최초 실행

  updateOrder();
})();
