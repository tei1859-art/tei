/* ========================================
   내비게이션 및 스크롤 진행률
======================================== */

const nav = document.querySelector("nav");

const topButton = document.querySelector(".top-button");

const navSpace = document.createElement("div");

if (nav) {
    nav.before(navSpace);
}


function updateScroll() {

    /* 내비게이션 고정 */

    if (nav) {

        const fixed =
            navSpace.getBoundingClientRect().top <= 0;

        nav.classList.toggle("fixed", fixed);

        navSpace.style.height =
            fixed ? nav.offsetHeight + "px" : "0px";

    }


    /* 스크롤 진행률 */

    const total =
        document.documentElement.scrollHeight - window.innerHeight;

    if (topButton) {

        const value = total > 0
            ? window.scrollY / total * 100
            : 0;

        const percent =
            Math.round(Math.max(0, Math.min(100, value))) + "%";

        topButton.style.setProperty("--progress", percent);

        topButton.dataset.percent = percent;

    }

}

window.addEventListener("scroll", updateScroll, {
    passive: true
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


    /* 메뉴 위치 고정 */

    function setMenuWidth() {

        menus.forEach(function (menu) {

            menu.parentElement.style.width = "";

        });

        const widths = Array.from(menus, function (menu) {

            return menu.getBoundingClientRect().width;

        });

        menus.forEach(function (menu, index) {

            menu.parentElement.style.width =
                widths[index] + "px";

        });

    }

    setMenuWidth();

    document.fonts.ready.then(setMenuWidth);

    window.addEventListener("resize", setMenuWidth);


    /* 마우스 호버 */

    menus.forEach(function (menu) {

        menu.addEventListener("mouseenter", function () {

            const item = menu.parentElement;

            const itemRect = item.getBoundingClientRect();

            const navRect = navList.getBoundingClientRect();

            const fontSize =
                parseFloat(getComputedStyle(menu).fontSize);

            const spacing =
                menu.textContent.trim().length * fontSize * 0.09;

            const width = itemRect.width + spacing;

            const left =
                itemRect.left - navRect.left
                + navList.scrollLeft - spacing / 2;

            underline.style.width = width + "px";

            underline.style.transform =
                "translateX(" + left + "px)";

            if (!underline.classList.contains("show")) {

                void underline.offsetWidth;

                underline.classList.add("show");

            }

        });

    });

    navList.addEventListener("mouseleave", function () {

        underline.classList.remove("show");

    });

}


/* ========================================
   카테고리 마름모 및 장식선 생성
======================================== */

const titles = document.querySelectorAll("section > h2");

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
            threshold: 0.3
        }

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
   메인 이미지 확대 팝업 생성
======================================== */

const popup = document.createElement("dialog");

popup.className = "image-popup home-viewer";

popup.setAttribute("aria-labelledby", "work-title");

popup.innerHTML = `

    <button type="button"
        class="popup-close"
        aria-label="닫기"
        autofocus>
        ×
    </button>

    <button type="button"
        class="popup-prev"
        aria-label="이전 작품">
    </button>

    <div class="work-layout">

        <div class="work-pictures"></div>

        <div class="work-copy" aria-live="polite">

            <p class="work-type"></p>

            <h3 id="work-title"></h3>

            <p class="work-description"></p>

            <dl></dl>

            <a class="work-project"
                target="_blank"
                rel="noopener"
                hidden>

                View Prototype ↗

            </a>

        </div>

    </div>

    <button type="button"
        class="popup-next"
        aria-label="다음 작품">
    </button>

    <div class="popup-counter">

        <span class="current"></span>

        <span class="slash">/</span>

        <span class="total"></span>

    </div>

`;

document.body.append(popup);


/* 팝업 요소 */

const find = selector => popup.querySelector(selector);

const pictures = find(".work-pictures");

const workCache = new Map();

let group = [];

let position = 0;

let renderId = 0;


/* ========================================
   상세 페이지 작품 정보 불러오기
======================================== */

function loadWorks(link) {

    if (!workCache.has(link)) {

        const request = fetch(link)

            .then(async function (response) {

                if (!response.ok) {

                    throw new Error("상세 페이지를 열 수 없습니다.");

                }

                const template = document.createElement("template");

                template.innerHTML = await response.text();

                const buttons =
                    template.content.querySelectorAll("main button.img-wrap");


                return Array.from(buttons, function (button) {

                    const project =
                        button.closest(".figma-project");

                    const caption =
                        button.nextElementSibling;

                    const name =
                        (caption?.querySelector("h3") || caption)
                            ?.textContent.trim();

                    const properties =
                        project?.dataset || button.dataset;

                    const proto =
                        project?.querySelector(".prototype-button")
                            ?.getAttribute("href");


                    /* 이미지 경로 변환 */

                    const images = Array.from(

                        button.querySelectorAll("img[src]"),

                        function (image) {

                            return new URL(
                                image.getAttribute("src"),
                                response.url
                            ).href;

                        }

                    );


                    /* 작품 정보 */

                    return {

                        images: images,

                        name:
                            name && name !== "작품명"
                                ? name
                                : button.querySelector("img")?.alt,

                        type:
                            project?.querySelector("h3")
                                ?.textContent.trim()
                            || button.dataset.type,

                        description:
                            button.dataset.desc
                            || caption?.querySelector("p")
                                ?.textContent.trim(),

                        tool: properties.tool,

                        period: properties.period,

                        credit: properties.credit,

                        prototype:
                            /^https:\/\/(www\.)?figma\.com\//i.test(proto || "")
                                && !proto.includes("PROJECT_ID")
                                ? proto
                                : ""

                    };

                });

            })

            .catch(function (error) {

                workCache.delete(link);

                console.warn(error.message);

                return [];

            });

        workCache.set(link, request);

    }

    return workCache.get(link);

}


/* ========================================
   메인 이미지와 상세 작품 연결
======================================== */

function selectWork(list, src, index) {

    const matches = list.filter(function (work) {

        return work.images.includes(src);

    });

    /* 동일한 이미지가 한 개일 때 */

    if (matches.length === 1) {

        return matches[0];

    }

    /* 같은 이미지를 여러 번 사용했을 때 */

    if (matches.includes(list[index])) {

        return list[index];

    }

    return null;

}


/* ========================================
   확대 이미지 표시
======================================== */

function showPictures(urls, name) {

    pictures.replaceChildren();

    pictures.classList.toggle("pair", urls.length === 2);

    urls.forEach(function (url, i) {

        const figure = document.createElement("figure");

        const photo = new Image();

        const label = i === 0 ? "Before" : "After";

        photo.alt =
            urls.length === 2 ? name + " " + label : name;


        /* 이미지 불러오기 실패 */

        photo.onerror = function () {

            const note = document.createElement("span");

            note.textContent =
                "이미지를 불러올 수 없습니다.";

            photo.replaceWith(note);

        };

        photo.src = url;

        figure.append(photo);


        /* 포토샵 Before / After */

        if (urls.length === 2) {

            const caption = document.createElement("figcaption");

            caption.textContent = label;

            figure.append(caption);

        }

        pictures.append(figure);

    });

}


/* ========================================
   작품 이미지 및 상세 정보 변경
======================================== */

async function showWork(next) {

    if (!group.length) return;

    const token = ++renderId;

    position = (next + group.length) % group.length;

    const button = group[position];

    const section = button.closest("section");

    const thumb = button.querySelector("img");

    const link =
        section.querySelector(".more-button-wrap a").href;


    const title = find("#work-title");

    const type = find(".work-type");

    const info = find(".work-description");

    const details = find("dl");

    const prototype = find(".work-project");


    /* 작품 번호 */

    find(".current").textContent =
        String(position + 1).padStart(2, "0");

    find(".total").textContent =
        String(group.length).padStart(2, "0");


    /* 작품이 한 개일 때 화살표 숨김 */

    find(".popup-prev").hidden = group.length < 2;

    find(".popup-next").hidden = group.length < 2;


    /* 스크롤 초기화 */

    find(".work-layout").scrollTop = 0;

    find(".work-copy").scrollTop = 0;


    /* 이전 작품 정보 초기화 */

    title.textContent = thumb.alt;

    type.textContent = section.id;

    info.textContent = "작품 정보를 불러오는 중…";

    details.replaceChildren();

    prototype.hidden = true;

    prototype.removeAttribute("href");


    /* 이미지 우선 표시 */

    showPictures([thumb.src], thumb.alt);


    /* 상세 페이지 정보 요청 */

    const list = await loadWorks(link);

    if (token !== renderId || !popup.open) return;

    const work = selectWork(list, thumb.src, position);


    /* 일치하는 작품이 없을 때 */

    if (!work) {

        info.textContent =
            "상세 정보를 불러오지 못했습니다.";

        return;

    }


    /* 작품명 및 설명 */

    title.textContent = work.name || thumb.alt;

    type.textContent = work.type || section.id;

    info.textContent = work.description || "";


    /* Before / After 이미지 */

    if (work.images.length === 2) {

        showPictures(work.images, title.textContent);

    }


    /* 사용 프로그램, 제작 기간, 기여도 */

    const workDetails = [

        ["사용 프로그램", work.tool],

        ["제작 기간", work.period],

        ["기여도", work.credit]

    ];

    for (const [label, value] of workDetails) {

        if (!value) continue;

        const dt = document.createElement("dt");

        const dd = document.createElement("dd");

        dt.textContent = label;

        dd.textContent = value;

        details.append(dt, dd);

    }


    /* 피그마 프로토타입 버튼 */

    if (work.prototype) {

        prototype.href = work.prototype;

        prototype.hidden = false;

    }

}


/* ========================================
   메인 작품 클릭
======================================== */

document.querySelectorAll(".home-main .img-wrap").forEach(

    function (button) {

        const image = button.querySelector("img");


        /* 이미지가 없는 경우 */

        function unavailable() {

            button.classList.add("missing-art");

            button.dataset.label = image.alt;

            button.setAttribute(
                "aria-label",
                image.alt + " 작품 정보 보기"
            );

        }

        image.addEventListener("error", unavailable);

        if (image.complete && !image.naturalWidth) {

            unavailable();

        }


        /* 클릭 시 확대 팝업 열기 */

        button.addEventListener("click", function () {

            group = Array.from(

                button.closest("section")
                    .querySelectorAll(".img-wrap")

            );

            popup.showModal();

            document.body.classList.add("popup-open");

            showWork(group.indexOf(button));

        });

    }

);


/* ========================================
   팝업 좌우 이동
======================================== */

find(".popup-prev").onclick = function () {

    showWork(position - 1);

};

find(".popup-next").onclick = function () {

    showWork(position + 1);

};


/* 닫기 버튼 */

find(".popup-close").onclick = function () {

    popup.close();

};


/* 키보드 방향키 */

popup.addEventListener("keydown", function (event) {

    if (event.key === "ArrowLeft" ||
        event.key === "ArrowRight") {

        event.preventDefault();

        showWork(

            position + (event.key === "ArrowLeft" ? -1 : 1)

        );

    }

});


/* 팝업 배경 클릭 시 닫기 */

popup.addEventListener("click", function (event) {

    if (event.target === popup) {

        popup.close();

    }

});


/* 팝업 종료 및 스크롤 복구 */

popup.addEventListener("close", function () {

    renderId++;

    document.body.classList.remove("popup-open");

    pictures.replaceChildren();

    group = [];

});


/* ========================================
   네비 클릭 시 카테고리 제목 강조
======================================== */

const categoryLinks =
    document.querySelectorAll('nav a[href^="#"]');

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
                threshold: 0.8
            }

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
   홈페이지 목업 미리보기
======================================== */

const homePreview =
    document.querySelector(".home-browser-screen");

const homeFrame =
    homePreview.querySelector("iframe");


/* 무한 반복 삽입 방지 */

if (window.self === window.top) {

    homeFrame.src = "./index.html?preview=1";

} else {

    homeFrame.src = "./pages/Illustrator.html";

}


/* 목업 크기 자동 조절 */

const homeObserver = new ResizeObserver(function () {

    const scale = homePreview.clientWidth / 1920;

    homeFrame.style.transform = "scale(" + scale + ")";

});

homeObserver.observe(homePreview);