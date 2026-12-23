/* ========================================
   내비게이션 및 스크롤 진행률
======================================== */

const nav = document.querySelector('nav');
const topButton = document.querySelector('.top-button');

const navSpace = document.createElement('div');

if (nav) {
    nav.after(navSpace);
}


function updateScroll() {

    if (nav) {

        const fixed = window.scrollY >= 240;

        nav.classList.toggle('fixed', fixed);

        navSpace.style.height = fixed ? '60px' : '0px';

    }


    const total =
        document.documentElement.scrollHeight - window.innerHeight;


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

            underline.style.width = width + 'px';

            underline.style.transform =
                'translateX(' + left + 'px)';


            if (!underline.classList.contains('show')) {

                void underline.offsetWidth;

                underline.classList.add('show');

            }

        });

    });


    navList.addEventListener('mouseleave', function () {

        underline.classList.remove('show');

    });

}


/* ========================================
   카테고리 마름모 및 장식선 생성
======================================== */

const titles = document.body.classList.contains('illustrator-page')
    ? []
    : document.querySelectorAll('section > h2');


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
   Illustrator 상세페이지 구분
======================================== */

const isIllustrator =
    document.body.classList.contains('illustrator-page')
    && document.getElementById('illustrator-popup');


if (isIllustrator) {

    /* ========================================
       Illustrator 상세페이지 팝업
    ======================================== */

    const works = [...document.querySelectorAll('.art')];

    const modal = document.getElementById('illustrator-popup');

    const info = modal.querySelector('.info');

    const preview = modal.querySelector('img');

    let current = 0;


    /* 작품 정보 불러오기 */

    function displayWork(index) {

        current = (index + works.length) % works.length;

        const work = works[current];

        const caption = work.nextElementSibling;


        preview.src = work.href;

        preview.alt = work.querySelector('img').alt;


        info.querySelector('small').textContent =
            caption.querySelector('small').textContent;

        info.querySelector('h2').textContent =
            caption.querySelector('h3').textContent;

        info.querySelector('p').textContent =
            caption.querySelector('p').textContent;

        info.querySelector('span').textContent =
            (current + 1) + ' / ' + works.length;

        modal.scrollTop = 0;

    }


    /* 이미지 클릭 시 팝업 열기 */

    works.forEach(function (work, index) {

        work.addEventListener('click', function (event) {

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

            document.body.classList.add('viewing');

        });

    });


    /* 닫기 버튼 */

    modal.querySelector('.close').onclick = function () {

        modal.close();

    };


    /* 이전 작품 */

    modal.querySelector('.prev').onclick = function () {

        displayWork(current - 1);

    };


    /* 다음 작품 */

    modal.querySelector('.next').onclick = function () {

        displayWork(current + 1);

    };


    /* 키보드 방향키 이동 */

    modal.addEventListener('keydown', function (event) {

        if (event.key === 'ArrowLeft') {

            displayWork(current - 1);

        }

        if (event.key === 'ArrowRight') {

            displayWork(current + 1);

        }

    });


    /* 팝업 외부 클릭 */

    modal.addEventListener('click', function (event) {

        if (event.target === modal) {

            modal.close();

        }

    });


    /* 팝업 종료 */

    modal.addEventListener('close', function () {

        document.body.classList.remove('viewing');

    });


} else {


    /* ========================================
       기존 메인페이지 이미지 확대 팝업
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


    const popupImage = popup.querySelector('img');

    const popupClose = popup.querySelector('.popup-close');

    const popupPrev = popup.querySelector('.popup-prev');

    const popupNext = popup.querySelector('.popup-next');

    const currentNumber = popup.querySelector('.current');

    const totalNumber = popup.querySelector('.total');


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


        currentNumber.textContent =
            String(currentIndex + 1).padStart(2, '0');

        totalNumber.textContent =
            String(count).padStart(2, '0');


        popupPrev.hidden = count === 1;

        popupNext.hidden = count === 1;


        const preview = new Image();

        preview.onload = function () {

            if (request !== imageRequest) return;

            const ratio =
                preview.naturalWidth / preview.naturalHeight;

            popupImage.style.width =
                'min(90vw, ' + (90 * ratio) + 'vh)';

            popupImage.src = preview.src;

            popupImage.alt = image.alt || '확대 이미지';

        };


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


                const section = item.closest('section');

                currentImages = Array.from(
                    section.querySelectorAll('.img-wrap img')
                );

                currentIndex = currentImages.indexOf(image);

                if (currentIndex === -1) return;


                popupImage.removeAttribute('src');

                popupImage.alt = '';

                popup.showModal();

                document.body.classList.add('popup-open');

                showImage(currentIndex);

            });

        }

    );


    /* 이전 작품 */

    popupPrev.addEventListener('click', function () {

        showImage(currentIndex - 1);

    });


    /* 다음 작품 */

    popupNext.addEventListener('click', function () {

        showImage(currentIndex + 1);

    });


    /* 키보드 방향키 */

    document.addEventListener('keydown', function (event) {

        if (!popup.open) return;

        if (currentImages.length <= 1) return;


        if (event.key === 'ArrowLeft') {

            event.preventDefault();

            showImage(currentIndex - 1);

        }

        if (event.key === 'ArrowRight') {

            event.preventDefault();

            showImage(currentIndex + 1);

        }

    });


    /* 닫기 버튼 */

    popupClose.addEventListener('click', function () {

        popup.close();

    });


    /* 외부 클릭 시 닫기 */

    popup.addEventListener('click', function (event) {

        if (event.target === popup) {

            popup.close();

        }

    });


    /* 팝업 종료 및 스크롤 복구 */

    popup.addEventListener('close', function () {

        imageRequest++;

        document.body.classList.remove('popup-open');

        popupImage.removeAttribute('src');

        currentImages = [];

        currentIndex = 0;

    });

}


/* ========================================
   네비 클릭 시 카테고리 제목 강조
======================================== */

const categoryLinks =
    document.querySelectorAll('nav a[href^="#"]');

let categoryObserver;


categoryLinks.forEach(function (link) {

    link.addEventListener('click', function () {

        const id = link.getAttribute('href').slice(1);

        const section = document.getElementById(id);

        if (!section) return;

        const title = section.querySelector('h2');

        if (!title) return;


        if (categoryObserver) {

            categoryObserver.disconnect();

        }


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


        title.onanimationend = function (event) {

            if (event.animationName === 'categoryFocus') {

                title.classList.remove('category-focus');

            }

        };

    });

});


/* ========================================
   Illustrator 휠 확대 및 마우스 드래그
======================================== */

(() => {

    const popup = document.getElementById('illustrator-popup');

    if (!popup) return;

    const image = popup.querySelector('.picture img');


    /* 기본 이미지 끌기 방지 */

    image.draggable = false;

    image.parentElement.style.overflow = 'hidden';

    image.style.transformOrigin = 'center';


    /* 초기값 */

    let scale = 1;

    let x = 0;

    let y = 0;

    let drag = null;


    /* ========================================
       이미지 위치 및 확대 적용
    ======================================== */

    function render() {

        const maxX =
            image.offsetWidth * (scale - 1) / 2;

        const maxY =
            image.offsetHeight * (scale - 1) / 2;


        /* 이미지 이동 범위 제한 */

        x = Math.max(-maxX, Math.min(maxX, x));

        y = Math.max(-maxY, Math.min(maxY, y));


        /* 확대 및 이동 적용 */

        image.style.transform = scale === 1
            ? ''
            : `translate(${x}px, ${y}px) scale(${scale})`;


        /* 마우스 커서 변경 */

        image.style.cursor = drag
            ? 'grabbing'
            : scale > 1
                ? 'grab'
                : 'zoom-in';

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

    image.addEventListener('wheel', function (event) {

        if (!popup.open || !event.deltaY || event.ctrlKey) {

            return;

        }

        event.preventDefault();


        /* 드래그 중 휠 확대 방지 */

        if (drag) return;


        /* 최소 1배 / 최대 5배 */

        const next = Math.min(5, Math.max(1,

            event.deltaY < 0
                ? scale * 1.2
                : scale / 1.2

        ));


        /* 원본 크기로 복귀 */

        if (next <= 1.00001) {

            resetZoom();

            return;

        }


        /* 마우스 위치를 중심으로 확대 */

        const rect = image.getBoundingClientRect();

        const factor = next / scale - 1;


        x -=
            (event.clientX - rect.left - rect.width / 2)
            * factor;

        y -=
            (event.clientY - rect.top - rect.height / 2)
            * factor;


        scale = next;

        render();

    }, { passive: false });


    /* ========================================
       마우스 왼쪽 버튼을 누르면 드래그 시작
    ======================================== */

    image.addEventListener('pointerdown', function (event) {

        if (
            scale <= 1 ||
            event.button !== 0 ||
            drag ||
            event.pointerType !== 'mouse'
        ) {

            return;

        }


        event.preventDefault();

        image.setPointerCapture(event.pointerId);


        drag = {

            id: event.pointerId,

            left: event.clientX - x,

            top: event.clientY - y

        };


        render();

    });


    /* ========================================
       버튼을 누르고 있을 때만 이미지 이동
    ======================================== */

    image.addEventListener('pointermove', function (event) {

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

    [
        'pointerup',
        'pointercancel',
        'lostpointercapture'

    ].forEach(function (type) {

        image.addEventListener(type, function (event) {

            if (drag && event.pointerId === drag.id) {

                stopDrag();

            }

        });

    });


    /* ========================================
       ESC 팝업 닫기
    ======================================== */

    popup.addEventListener('keydown', function (event) {

        if (event.key === 'Escape') {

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

        attributeFilter: ['src']

    });


    /* 팝업 닫을 때 초기화 */

    popup.addEventListener('close', resetZoom);


    /* 브라우저 포커스 해제 시 드래그 종료 */

    window.addEventListener('blur', stopDrag);


    /* 브라우저 크기 변경 시 초기화 */

    window.addEventListener('resize', resetZoom);

})();

/* ========================================
   메인 Illustrator 전용 확대 팝업
======================================== */

(() => {

    const gallery = document.querySelector(
        '#Illustrator .ill-gallery'
    );

    const modal = document.getElementById('ill-modal');

    if (!gallery || !modal) return;


    /* 작품 목록 */

    const items = Array.from(
        gallery.querySelectorAll('.ill-item')
    );


    /* 팝업 요소 */

    const image = document.getElementById('ill-image');

    const title = document.getElementById('ill-title');

    const category = document.getElementById('ill-category');

    const description = document.getElementById('ill-text');

    const count = document.getElementById('ill-count');

    const prev = document.getElementById('ill-prev');

    const next = document.getElementById('ill-next');

    const close = modal.querySelector('.ill-close');

    const picture = modal.querySelector('.ill-picture');

    const info = modal.querySelector('.ill-info');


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
            (image.offsetWidth * scale -
                picture.clientWidth) / 2
        );

        const maxY = Math.max(
            0,
            (image.offsetHeight * scale -
                picture.clientHeight) / 2
        );


        positionX = Math.max(
            -maxX,
            Math.min(maxX, positionX)
        );

        positionY = Math.max(
            -maxY,
            Math.min(maxY, positionY)
        );


        image.style.transform =
            `translate(${positionX}px, ${positionY}px)
             scale(${scale})`;


        image.classList.toggle(
            'zoomed',
            scale > 1
        );


        image.classList.toggle(
            'dragging',
            dragging
        );

    }


    /* ========================================
       드래그 종료
    ======================================== */

    function stopDrag() {

        dragging = false;

        if (
            pointerId !== null &&
            image.hasPointerCapture(pointerId)
        ) {

            image.releasePointerCapture(pointerId);

        }

        pointerId = null;

        image.classList.remove('dragging');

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

        currentIndex =
            (index + items.length) % items.length;


        const item = items[currentIndex];

        const thumbnail = item.querySelector('img');

        const currentRequest = ++requestId;


        /* 확대 상태 초기화 */

        resetImage();


        /* 작품명 */

        title.textContent =
            item.dataset.title || '';


        /* 디자인 분야 */

        category.textContent =
            item.dataset.category || '';


        /* 제작 의도 */

        description.textContent =
            item.dataset.description || '';


        /* 현재 작품 번호 */

        count.textContent =
            String(currentIndex + 1).padStart(2, '0')
            + ' / ' +
            String(items.length).padStart(2, '0');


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


        largeImage.src =
            item.dataset.large || thumbnail.src;


        /* 팝업 스크롤 초기화 */

        modal.scrollTop = 0;

        info.scrollTop = 0;

    }


    /* ========================================
       작품 클릭 시 팝업 열기
    ======================================== */

    items.forEach(function (item, index) {

        item.addEventListener('click', function () {

            if (!modal.open) {

                modal.showModal();

            }

            document.body.classList.add('ill-open');

            showWork(index);

        });

    });


    /* ========================================
       이전 작품
    ======================================== */

    prev.addEventListener('click', function () {

        showWork(currentIndex - 1);

    });


    /* ========================================
       다음 작품
    ======================================== */

    next.addEventListener('click', function () {

        showWork(currentIndex + 1);

    });


    /* ========================================
       닫기 버튼
    ======================================== */

    close.addEventListener('click', function () {

        modal.close();

    });


    /* ========================================
       팝업 외부 클릭 시 닫기
    ======================================== */

    modal.addEventListener('click', function (event) {

        if (event.target === modal) {

            modal.close();

        }

    });


    /* ========================================
       키보드 방향키 및 ESC
    ======================================== */

    modal.addEventListener('keydown', function (event) {

        if (!modal.open) return;


        /* ESC 닫기 */

        if (event.key === 'Escape') {

            event.preventDefault();

            modal.close();

        }


        /* 왼쪽 방향키 */

        if (event.key === 'ArrowLeft') {

            event.preventDefault();

            showWork(currentIndex - 1);

        }


        /* 오른쪽 방향키 */

        if (event.key === 'ArrowRight') {

            event.preventDefault();

            showWork(currentIndex + 1);

        }

    });


    /* ========================================
       마우스 휠 확대 및 축소
    ======================================== */

    image.addEventListener('wheel', function (event) {

        if (!modal.open) return;

        if (event.ctrlKey) return;

        event.preventDefault();

        if (dragging || event.deltaY === 0) return;


        const previousScale = scale;


        /* 확대 */

        if (event.deltaY < 0) {

            scale *= 1.2;

        }


        /* 축소 */

        else {

            scale /= 1.2;

        }


        /* 최대 최소 배율 제한 */

        scale = Math.max(
            minScale,
            Math.min(maxScale, scale)
        );


        /* 원래 크기로 돌아오면 위치 초기화 */

        if (scale <= 1.00001) {

            resetImage();

            return;

        }


        /* 마우스 위치 기준 확대 */

        const rect = image.getBoundingClientRect();

        const mouseX =
            event.clientX - rect.left - rect.width / 2;

        const mouseY =
            event.clientY - rect.top - rect.height / 2;


        const ratio = scale / previousScale;


        positionX -= mouseX * (ratio - 1);

        positionY -= mouseY * (ratio - 1);


        updateImage();

    }, {

        passive: false

    });


    /* ========================================
       마우스 왼쪽 버튼 드래그 시작
    ======================================== */

    image.addEventListener('pointerdown', function (event) {

        if (scale <= 1) return;

        if (event.button !== 0) return;

        if (event.pointerType !== 'mouse') return;

        if (dragging) return;


        event.preventDefault();


        dragging = true;

        pointerId = event.pointerId;


        startX = event.clientX - positionX;

        startY = event.clientY - positionY;


        image.setPointerCapture(pointerId);

        image.classList.add('dragging');

    });


    /* ========================================
       드래그 중 이미지 이동
    ======================================== */

    image.addEventListener('pointermove', function (event) {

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

    image.addEventListener('pointerup', stopDrag);

    image.addEventListener('pointercancel', stopDrag);

    image.addEventListener('lostpointercapture', stopDrag);


    /* 이미지 불러오기 완료 */

    image.addEventListener('load', updateImage);


    /* ========================================
       팝업 종료 시 초기화
    ======================================== */

    modal.addEventListener('close', function () {

        requestId++;

        resetImage();

        document.body.classList.remove('ill-open');

        image.removeAttribute('src');

        image.alt = '';

    });


    /* 브라우저 포커스 해제 */

    window.addEventListener('blur', stopDrag);


    /* 브라우저 크기 변경 */

    window.addEventListener('resize', function () {

        if (modal.open) {

            resetImage();

        }

    });

})();

/* ========================================
   Web 실제 포트폴리오 미리보기
======================================== */

(() => {

    const cover = document.querySelector(
        '#Web .portfolio-preview'
    );

    if (!cover) return;


    /* 현재 페이지가 미리보기인지 확인 */

    const params = new URLSearchParams(
        window.location.search
    );


    /* 미리보기 내부의 무한 반복 방지 */

    if (params.get('preview') === '1') {

        document.querySelectorAll(
            'a[href^="pages/"]'
        ).forEach(function (link) {

            link.target = '_top';

        });

        return;

    }


    /* 홈페이지 미리보기 박스 생성 */

    const box = document.createElement('div');

    box.className = 'web-live-box';


    /* 실제 홈페이지 불러오기 */

    const frame = document.createElement('iframe');

    frame.src = 'index.html?preview=1';

    frame.title = '엄민준 포트폴리오 전체 미리보기';

    frame.loading = 'lazy';

    frame.className = 'web-live-frame';


    /* 기존 목업 교체 */

    box.append(frame);

    cover.replaceWith(box);

})();

/* ========================================
    Photoshop Gallery
======================================== */

;(() => {

    const host = document.getElementById('ps-gallery');

    if (!host || host.children.length) return;

    const full = host.hasAttribute('data-full');

    const img = (full ? '../' : '') + 'image/Photoshop/';


    /* ========================================
        작품 정보 및 제작 의도
    ======================================== */

    const works = [

        [
            'movie',

            '경계',

            'Double Exposure',

            '한 인물의 실루엣에 다른 인물의 표정을 겹쳐 두 사람 사이의 긴장감을 표현했습니다. 차가운 푸른빛과 붉은빛의 대비를 통해 영화 특유의 분위기를 담고자 했습니다.',

            [
                ['인물 소스', 'movie']
            ]
        ],

        [
            'nikon',

            '순간의 기록',

            'Product Advertising',

            '맹금의 강렬한 눈빛을 카메라 액정에 한 번 더 담아 찰나의 표정까지 기록하는 카메라의 매력을 표현하고자 했습니다.',

            [
                ['맹금 사진', 'eagle'],
                ['카메라 사진', 'camera']
            ]
        ],

        [
            'speed',

            'Dynamic Speed',

            'Motion Blur',

            '코너를 도는 오토바이의 역동적인 움직임을 표현하고자 했습니다. 라이더는 선명하게 남기고 트랙의 잔상과 기울어진 타이포그래피를 통해 속도감을 강조했습니다.',

            [
                ['트랙 원본', 'speed']
            ]
        ],

        [
            'wow',

            'WOW',

            'Fashion Typography',

            '인물의 다양한 자세와 타이포그래피를 결합해 패션 화보의 자유로운 분위기를 표현했습니다. 인물과 글자가 앞뒤로 교차하도록 구성해 공간감을 더했습니다.',

            [
                ['인물 원본', 'wow']
            ]
        ],

        [
            'nice-day',

            'Nice Day',

            'Photo Retouching',

            '하늘을 가로지르는 전선을 제거해 구름의 형태를 살렸습니다. 구름 뒤로 글자 일부를 숨겨 타이포그래피가 하늘에 떠 있는 듯한 모습을 표현했습니다.',

            [
                ['하늘 원본', 'cloud']
            ]
        ],

        [
            'home',

            'HOME',

            'Mood Poster',

            '창문 너머로 들어오는 따뜻한 빛과 두 사람의 어두운 실루엣을 대비시켜 익숙한 공간에서 느껴지는 편안함과 조용한 순간을 담고자 했습니다.',

            []
        ],

        [
            'compose',

            '거리 담기',

            '화면 합성 연습 자료',

            '거리 사진과 휴대폰 사진을 조합한 별도의 합성 예제입니다. 화면 안팎의 선명도 차이를 비교할 수 있습니다.',

            [
                ['휴대폰 원본', 'phone'],
                ['거리 원본', 'city']
            ]
        ]

    ];


    /* ========================================
        메인 및 상세페이지 작품 배치
    ======================================== */

    const list = full
        ? works
        : [works[0], works[2], works[1]];


    const groups = [

        '인물과 제품 합성',

        '움직임과 타이포그래피',

        '빛과 분위기',

        '화면 합성 연습'

    ];


    /* ========================================
        Photoshop 확대 팝업 생성
    ======================================== */

    const dlg = document.createElement('dialog');

    dlg.id = 'ps-view';

    dlg.setAttribute('aria-labelledby', 'ps-title');

    dlg.innerHTML = `

        <div class="ps-layout">

            <div class="ps-stage">

                <img draggable="false" alt="">

            </div>

            <div class="ps-info">

                <div class="ps-bar">

                    <button aria-label="이전 작품">
                        ←
                    </button>

                    <span></span>

                    <button aria-label="다음 작품">
                        →
                    </button>

                    <button aria-label="닫기" autofocus>
                        ×
                    </button>

                </div>

                <h3 id="ps-title"></h3>

                <h4>제작 의도</h4>

                <p></p>

                <div class="ps-tabs"></div>

                <small aria-live="polite"></small>

                <div class="ps-bar">

                    <button aria-label="축소">
                        −
                    </button>

                    <button title="배율 초기화">
                        100%
                    </button>

                    <button aria-label="확대">
                        ＋
                    </button>

                </div>

                <small>

                    마우스 휠로 확대 및 축소
                    <br>

                    클릭한 상태로 드래그하여 이동
                    <br>

                    ← → 작품 이동 · ESC 닫기

                </small>

            </div>

        </div>

    `;

    document.body.append(dlg);


    /* ========================================
        팝업 요소 선택
    ======================================== */

    const find = selector => dlg.querySelector(selector);

    const stage = find('.ps-stage');

    const photo = find('img');

    const tabs = find('.ps-tabs');


    const [

        prev,
        next,
        close,
        minus,
        reset,
        plus

    ] = dlg.querySelectorAll('button');


    let grid;

    let index = 0;

    let z = 1;

    let x = 0;

    let y = 0;

    let drag = null;

    let old;


    /* ========================================
        작품 카드 생성
    ======================================== */

    list.forEach(([key, title, type], i) => {

        if (i === 0 || (full && i % 2 === 0)) {

            if (full) {

                host.insertAdjacentHTML(
                    'beforeend',

                    '<h2>' + groups[i / 2] + '</h2>'
                );

            }


            grid = document.createElement('div');

            grid.className = 'ps-grid';


            if (full && (i === 0 || i === 4)) {

                grid.classList.add('ps-tall');

            }


            if (full && i === 6) {

                grid.classList.add('ps-single');

            }


            host.append(grid);

        }


        const card = document.createElement('button');

        card.type = 'button';

        card.className = 'ps-card';

        card.setAttribute('aria-haspopup', 'dialog');


        const file = key === 'compose'
            ? 'source/compose'
            : key;


        card.innerHTML = `

            <span class="ps-pic">

                <img
                    loading="lazy"
                    src="${img}${file}.webp"
                    alt="${title}"
                >

            </span>

            <span class="ps-label">

                <b>${type}</b>

                <span aria-hidden="true">↗</span>

            </span>

        `;


        card.onclick = () => {

            old = document.documentElement.style.overflow;

            document.documentElement.style.overflow = 'hidden';

            dlg.showModal();

            show(i);

        };


        grid.append(card);

    });


    /* ========================================
        작품 정보 및 원본 비교
    ======================================== */

    function show(i) {

        index = (i + list.length) % list.length;


        const [

            key,
            title,
            type,
            desc,
            sources

        ] = list[index];


        find('h3').textContent = title;

        find('h4').textContent =
            key === 'compose' ? '연습 내용' : '제작 의도';

        find('p').textContent = desc;


        find('.ps-bar span').textContent =
            (index + 1) + ' / ' + list.length;


        tabs.replaceChildren();


        const ext = ['movie', 'nikon'].includes(key)
            ? '.webp'
            : '.gif';


        const views = key === 'compose'

            ? [

                [
                    '합성 예제',

                    'source/compose.webp',

                    '화면 합성 연습 자료입니다.'
                ]

            ]

            : [

                [
                    '보정본',

                    key + '.webp',

                    key === 'wow'
                        ? '글자의 대비를 조정했습니다.'
                        : '직접 편집한 작업에 AI 보조 보정을 더했습니다.'
                ],

                [
                    '직접 편집본',

                    'work/' + key + ext,

                    '추가 보정 전 직접 편집한 작업입니다.'
                ]

            ];


        /* 원본 이미지 추가 */

        for (const [label, file] of sources) {

            views.push([

                label,

                'source/' + file + '.webp',

                '편집에 사용한 소스 이미지입니다.'

            ]);

        }


        /* 원본 및 보정본 버튼 생성 */

        for (const [label, path, note] of views) {

            const btn = document.createElement('button');

            btn.type = 'button';

            btn.textContent = label;


            btn.onclick = () => {

                for (const b of tabs.children) {

                    b.setAttribute(
                        'aria-pressed',
                        String(b === btn)
                    );

                }


                photo.src = img + path;

                photo.alt = title + ' · ' + label;


                find('small').textContent = note;


                drag = null;

                zoom(1);

            };


            tabs.append(btn);

        }


        tabs.firstChild.click();


        dlg.scrollTop = 0;

        find('.ps-info').scrollTop = 0;

    }


    /* ========================================
        이미지 이동 범위 제한
    ======================================== */

    const clamp = (value, limit) => {

        return Math.max(
            -limit,
            Math.min(value, limit)
        );

    };


    /* ========================================
        이미지 화면 적용
    ======================================== */

    function paint() {

        const w = stage.clientWidth;

        const h = stage.clientHeight;


        const scale = Math.min(

            w / (photo.naturalWidth || 1),

            h / (photo.naturalHeight || 1)

        ) * z;


        x = clamp(

            x,

            Math.max(
                0,
                (photo.naturalWidth * scale - w) / 2
            )

        );


        y = clamp(

            y,

            Math.max(
                0,
                (photo.naturalHeight * scale - h) / 2
            )

        );


        photo.style.transform =
            `translate(${x}px, ${y}px) scale(${z})`;


        reset.textContent =
            Math.round(z * 100) + '%';


        stage.style.cursor = drag
            ? 'grabbing'
            : z > 1
                ? 'grab'
                : 'default';

    }


    /* ========================================
        이미지 확대 및 축소
    ======================================== */

    function zoom(n, u = 0, v = 0) {

        const r = Math.min(
            5,
            Math.max(1, n)
        );


        x = u + (x - u) * r / z;

        y = v + (y - v) * r / z;


        z = r;


        paint();

    }


    /* ========================================
        이전 및 다음 작품
    ======================================== */

    prev.onclick = () => {

        show(index - 1);

    };


    next.onclick = () => {

        show(index + 1);

    };


    /* ========================================
        팝업 닫기
    ======================================== */

    close.onclick = () => {

        dlg.close();

    };


    dlg.onclose = () => {

        document.documentElement.style.overflow = old;

        drag = null;

    };


    dlg.onclick = event => {

        if (event.target === dlg) {

            dlg.close();

        }

    };


    /* ========================================
        키보드 방향키 및 ESC
    ======================================== */

    dlg.onkeydown = event => {

        if (event.key === 'Escape') {

            event.stopPropagation();

        }


        if (

            event.key === 'ArrowLeft' ||

            event.key === 'ArrowRight'

        ) {

            event.stopPropagation();

            event.preventDefault();


            show(

                index +

                (event.key === 'ArrowLeft' ? -1 : 1)

            );


            close.focus();

        }

    };


    /* ========================================
        확대 축소 버튼
    ======================================== */

    minus.onclick = () => {

        zoom(z / 1.25);

    };


    plus.onclick = () => {

        zoom(z * 1.25);

    };


    reset.onclick = () => {

        zoom(1);

    };


    /* ========================================
        마우스 휠 확대
    ======================================== */

    stage.addEventListener('wheel', event => {

        event.preventDefault();


        const bounds = stage.getBoundingClientRect();


        zoom(

            z * (

                event.deltaY < 0

                    ? 1.15

                    : 1 / 1.15

            ),

            event.clientX -
            bounds.x -
            bounds.width / 2,

            event.clientY -
            bounds.y -
            bounds.height / 2

        );

    }, {

        passive: false

    });


    /* ========================================
        마우스 클릭 드래그 이동
    ======================================== */

    stage.onpointerdown = event => {

        if (

            z <= 1 ||

            event.button !== 0 ||

            drag

        ) return;


        stage.setPointerCapture(event.pointerId);


        drag = [

            event.clientX - x,

            event.clientY - y,

            event.pointerId

        ];


        paint();

    };


    stage.onpointermove = event => {

        if (

            !drag ||

            drag[2] !== event.pointerId

        ) return;


        x = event.clientX - drag[0];

        y = event.clientY - drag[1];


        paint();

    };


    stage.onlostpointercapture = () => {

        drag = null;

        paint();

    };


    /* ========================================
        이미지 로딩 및 화면 크기 변경
    ======================================== */

    photo.onload = paint;


    new ResizeObserver(paint).observe(stage);


})();