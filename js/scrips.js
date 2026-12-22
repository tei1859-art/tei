/* ========================================
   내비게이션 및 스크롤 진행률
======================================== */

const nav = document.querySelector('nav');
const topButton = document.querySelector('.top-button');

const navSpace = document.createElement('div');

if (nav) {
    nav.after(navSpace);
}


/* 스크롤 이벤트 */

function updateScroll() {

    /* 내비게이션 고정 */

    if (nav) {

        const fixed = window.scrollY >= 240;

        nav.classList.toggle('fixed', fixed);

        navSpace.style.height = fixed ? '60px' : '0px';

    }


    /* 전체 스크롤 높이 */

    const total =
        document.documentElement.scrollHeight - window.innerHeight;


    /* TOP 버튼 진행률 */

    if (topButton) {

        const value = total > 0
            ? window.scrollY / total * 100
            : 0;

        const percent =
            Math.round(Math.max(0, Math.min(100, value))) + '%';

        topButton.style.setProperty('--progress', percent);

        topButton.dataset.percent = percent;

    }

}


window.addEventListener('scroll', updateScroll, {
    passive: true
});

window.addEventListener('resize', updateScroll);

window.addEventListener('load', updateScroll);

updateScroll();


/* ========================================
   내비게이션 이동형 밑줄
======================================== */

const navList = document.querySelector('nav > ul');

if (navList) {

    const menus = navList.querySelectorAll('li > a');

    const underline = document.createElement('span');

    underline.classList.add('nav-underline');

    underline.setAttribute('aria-hidden', 'true');

    navList.appendChild(underline);


    /* 메뉴 위치 고정 */

    function setMenuWidth() {

        menus.forEach(function (menu) {

            menu.parentElement.style.width = '';

        });

        const widths = Array.from(menus, function (menu) {

            return menu.getBoundingClientRect().width;

        });

        menus.forEach(function (menu, index) {

            menu.parentElement.style.width =
                widths[index] + 'px';

        });

    }

    setMenuWidth();

    document.fonts.ready.then(setMenuWidth);


    /* 마우스 호버 */

    menus.forEach(function (menu) {

        menu.addEventListener('mouseenter', function () {

            const item = menu.parentElement;

            const itemRect =
                item.getBoundingClientRect();

            const navRect =
                navList.getBoundingClientRect();

            const fontSize =
                parseFloat(getComputedStyle(menu).fontSize);

            const spacing =
                menu.textContent.trim().length * fontSize * 0.09;

            const width = itemRect.width + spacing;

            const left =
                itemRect.left - navRect.left - spacing / 2;


            /* 밑줄 위치 및 너비 설정 */

            underline.style.width = width + 'px';

            underline.style.transform =
                'translateX(' + left + 'px)';


            /* 최초 호버 위치에서 밑줄 생성 */

            if (!underline.classList.contains('show')) {

                void underline.offsetWidth;

                underline.classList.add('show');

            }

        });

    });


    /* 마우스 이탈 시 밑줄 제거 */

    navList.addEventListener('mouseleave', function () {

        underline.classList.remove('show');

    });

}


/* ========================================
   카테고리 마름모 및 장식선 생성
======================================== */

const titles = document.querySelectorAll('section > h2');

titles.forEach(function (title) {

    const leftLine = document.createElement('span');

    const rightLine = document.createElement('span');

    leftLine.className = 'title-line left';

    rightLine.className = 'title-line right';

    leftLine.setAttribute('aria-hidden', 'true');

    rightLine.setAttribute('aria-hidden', 'true');

    title.prepend(leftLine);

    title.append(rightLine);

    title.classList.add('has-decoration');

});


/* ========================================
   스크롤 시 카테고리 장식선 등장
======================================== */

if ('IntersectionObserver' in window) {

    const titleObserver = new IntersectionObserver(

        function (entries) {

            entries.forEach(function (entry) {

                if (entry.isIntersecting) {

                    entry.target.classList.add('title-active');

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

        title.classList.add('title-active');

    });

}


/* ========================================
   이미지 확대 팝업 생성
======================================== */

const popup = document.createElement('dialog');

popup.className = 'image-popup';

popup.setAttribute('aria-label', '작품 확대 보기');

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


/* 팝업 요소 선택 */

const popupImage = popup.querySelector('img');

const popupClose = popup.querySelector('.popup-close');

const popupPrev = popup.querySelector('.popup-prev');

const popupNext = popup.querySelector('.popup-next');

const currentNumber = popup.querySelector('.current');

const totalNumber = popup.querySelector('.total');


/* 현재 작품 정보 */

let currentImages = [];

let currentIndex = 0;

let imageRequest = 0;


/* ========================================
   작품 이미지 변경
======================================== */

function showImage(index) {

    if (currentImages.length === 0) return;

    const count = currentImages.length;


    /* 마지막 작품에서 첫 작품으로 순환 */

    currentIndex = (index + count) % count;

    const image = currentImages[currentIndex];

    const request = ++imageRequest;


    /* 작품 번호 표시 */

    currentNumber.textContent =
        String(currentIndex + 1).padStart(2, '0');

    totalNumber.textContent =
        String(count).padStart(2, '0');


    /* 작품이 하나일 경우 화살표 숨김 */

    popupPrev.hidden = count === 1;

    popupNext.hidden = count === 1;


    /* 다음 이미지 미리 불러오기 */

    const preview = new Image();

    preview.onload = function () {

        if (request !== imageRequest) return;


        /* 원본 이미지 비율 계산 */

        const ratio =
            preview.naturalWidth / preview.naturalHeight;


        /* 이미지 크기 설정 */

        popupImage.style.width =
            'min(90vw, ' + (90 * ratio) + 'vh)';


        /* 페이드 및 확대 효과 없이 이미지 교체 */

        popupImage.src = preview.src;

        popupImage.alt = image.alt || '확대 이미지';

    };


    /* 이미지 불러오기 실패 */

    preview.onerror = function () {

        if (request !== imageRequest) return;

        popupImage.removeAttribute('src');

        popupImage.alt = '이미지를 불러올 수 없습니다.';

    };


    preview.src = image.currentSrc || image.src;

}


/* ========================================
   작품 클릭 시 팝업 열기
======================================== */

document.querySelectorAll('section .img-wrap').forEach(

    function (item) {

        item.addEventListener('click', function (event) {

            const image = item.querySelector('img');

            if (!image) return;

            event.preventDefault();


            /* 현재 카테고리 선택 */

            const section = item.closest('section');


            /* 같은 카테고리의 작품만 가져오기 */

            currentImages = Array.from(
                section.querySelectorAll('.img-wrap img')
            );


            /* 클릭한 작품의 순서 확인 */

            currentIndex = currentImages.indexOf(image);

            if (currentIndex === -1) return;


            /* 이전 이미지 초기화 */

            popupImage.removeAttribute('src');

            popupImage.alt = '';


            /* 팝업 열기 */

            popup.showModal();

            document.body.classList.add('popup-open');

            showImage(currentIndex);

        });

    }

);


/* ========================================
   이전 작품 버튼
======================================== */

popupPrev.addEventListener('click', function () {

    showImage(currentIndex - 1);

});


/* ========================================
   다음 작품 버튼
======================================== */

popupNext.addEventListener('click', function () {

    showImage(currentIndex + 1);

});


/* ========================================
   키보드 방향키 이동
======================================== */

document.addEventListener('keydown', function (event) {

    if (!popup.open) return;

    if (currentImages.length <= 1) return;


    /* 왼쪽 방향키 */

    if (event.key === 'ArrowLeft') {

        event.preventDefault();

        showImage(currentIndex - 1);

    }


    /* 오른쪽 방향키 */

    if (event.key === 'ArrowRight') {

        event.preventDefault();

        showImage(currentIndex + 1);

    }

});


/* ========================================
   X 버튼 클릭 시 팝업 닫기
======================================== */

popupClose.addEventListener('click', function () {

    popup.close();

});


/* ========================================
   이미지 외부 클릭 시 팝업 닫기
======================================== */

popup.addEventListener('click', function (event) {

    if (event.target === popup) {

        popup.close();

    }

});


/* ========================================
   팝업 종료 및 스크롤 복구
======================================== */

popup.addEventListener('close', function () {

    imageRequest++;

    document.body.classList.remove('popup-open');

    popupImage.removeAttribute('src');

    currentImages = [];

    currentIndex = 0;

});

/* 네비 클릭 시 카테고리 제목 강조 */

const categoryLinks = document.querySelectorAll('nav a[href^="#"]');

let categoryObserver;

categoryLinks.forEach(function (link) {

    link.addEventListener('click', function () {

        const id = link.getAttribute('href').slice(1);

        const section = document.getElementById(id);

        if (!section) return;

        const title = section.querySelector('h2');

        if (!title) return;


        /* 이전 감시 종료 */

        if (categoryObserver) {
            categoryObserver.disconnect();
        }


        /* 제목이 화면에 들어오면 실행 */

        categoryObserver = new IntersectionObserver(

            function (entries, observer) {

                entries.forEach(function (entry) {

                    if (entry.intersectionRatio >= 0.8) {

                        title.classList.remove('category-focus');

                        void title.offsetWidth;

                        title.classList.add('category-focus');

                        observer.disconnect();

                    }

                });

            },

            {
                threshold: 0.8
            }

        );

        categoryObserver.observe(title);


        /* 애니메이션 종료 후 초기화 */

        title.onanimationend = function (event) {

            if (event.animationName === 'categoryFocus') {

                title.classList.remove('category-focus');

            }

        };

    });

});