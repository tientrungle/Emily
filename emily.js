/* ==========================================================================
   MỤC LỤC (TABLE OF CONTENTS)
   1. STICKY MENU - Ẩn/hiện header khi cuộn
   2. RUN NUMBER - Đếm số khi cuộn tới section giới thiệu
   3. PRODUCT CARD TOOLTIP - Hover tooltip cho quick button
   4. FAQS - Giữ màu đỏ tiêu đề khi mở câu hỏi
   5. CATEGORY TITLE - Ẩn tiêu đề khi ở trang Tất cả sản phẩm
   6. SEARCH PAGE - Xử lý trang tìm kiếm (ẩn alert, ẩn sản phẩm khi chưa tìm, đổi tiêu đề khi có kết quả)
   7. SEARCH POPUP - Ẩn danh sách sản phẩm khi chưa nhập từ khóa tìm kiếm
   8. SP ĐÃ XEM - Ẩn section sản phẩm đã xem khi chưa xem sản phẩm nào
   ========================================================================== */

/* ==========================================================================
   1. STICKY MENU - AN/HIEN HEADER KHI CUON
   ========================================================================== */
const secFixed = $('.x-section[sticky-for]')
const secUnFixed = $(`#${$(secFixed).first().attr('sticky-for')}`)
window.location.pathname == "/" ? $(secUnFixed, secFixed).addClass('menu-fixed') : ''
$(window).scroll(() => {
    if ($(secUnFixed).offset()?.top > $(secUnFixed).outerHeight() + 50) {
        $(secFixed).css({ "opacity": "1", "visibility": "visible", "height": "auto" });
        $(secUnFixed).css({ "opacity": "0", "visibility": "hidden", "height": "0" });
    } else {
        $(secFixed).css({ "opacity": "0", "visibility": "hidden", "height": "0" });
        $(secUnFixed).css({ "opacity": "1", "visibility": "visible", "height": "auto" });
    }
});

/* ==========================================================================
   2. RUN NUMBER - HIỆU ỨNG XÁO SỐ NGẮN HẠN (RANDOM SCRAMBLE COUNTER)
   ========================================================================== */
(function () {
    const initRunNumber = () => {
        const numbers = document.querySelectorAll('.run-number:not([data-run-number-ready="true"])');
        if (!numbers.length) return;

        const animateNumber = (item) => {
            if (item.dataset.runNumberDone === 'true') return;

            const textEl = item.querySelector('.x-text') || item;
            const rawValue = (item.dataset.runNumberTarget || textEl.textContent || '').trim();
            const match = rawValue.match(/\d+/);

            if (!match) return;

            const target = parseInt(match[0], 10);
            const padLength = match[0].length; // Độ dài chuỗi số (ví dụ: 2 ký tự cho "01")
            const duration = 800; // Tổng thời gian nhảy số (0.8 giây)
            const scrambleInterval = 50; // Tốc độ đổi số ngẫu nhiên (50ms mỗi lần đổi)

            item.dataset.runNumberDone = 'true';

            const startTime = performance.now();

            // Hàm tạo một chuỗi số ngẫu nhiên đúng độ dài padLength
            const getRandomNumber = (length) => {
                const max = Math.pow(10, length) - 1;
                const randomVal = Math.floor(Math.random() * (max + 1));
                return String(randomVal).padStart(length, '0');
            };

            let lastUpdate = 0;

            const render = (now) => {
                const progress = (now - startTime) / duration;

                if (progress < 1) {
                    // Cập nhật số ngẫu nhiên mỗi 40ms để tạo hiệu ứng quay số tốc độ cao
                    if (now - lastUpdate > scrambleInterval) {
                        textEl.textContent = getRandomNumber(padLength);
                        lastUpdate = now;
                    }
                    requestAnimationFrame(render);
                } else {
                    // Kết thúc hiệu ứng: Khóa cứng về đúng số mục tiêu gốc
                    textEl.textContent = String(target).padStart(padLength, '0');
                }
            };

            requestAnimationFrame(render);
        };

        numbers.forEach((item) => {
            item.dataset.runNumberReady = 'true';

            if (!('IntersectionObserver' in window)) {
                animateNumber(item);
                return;
            }

            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        animateNumber(entry.target);
                        observer.unobserve(entry.target);
                    }
                });
            }, {
                root: null,
                rootMargin: '0px 0px -10% 0px',
                threshold: 0.25
            });

            observer.observe(item);
        });
    };

    document.addEventListener('DOMContentLoaded', initRunNumber);
    window.addEventListener('load', initRunNumber);
    setTimeout(initRunNumber, 300);
    setTimeout(initRunNumber, 1000);
})();

/* ==========================================================================
   3. PRODUCT CARD TOOLTIP - HOVER TOOLTIP CHO QUICK BUTTON
   Chỉ áp dụng cho Màn 4 & 5 (desktop >= 1320px)

   Cấu trúc DOM trong product-overlay[quick-view] > container:
     - children[0]: container[OpenQuickView]  → icon Mắt (Xem nhanh)
     - children[1]: container[OpenProductPage] → icon Trang (Xem chi tiết / trang sp)
     - children[2]: div#BUTTON-xxx            → tooltip "Xem chi tiết"
     - children[3]: div#BUTTON-xxx            → tooltip "Thêm vào giỏ hàng"

   Mapping đúng theo yêu cầu user:
     btn[0] (icon mắt / QuickView) → tooltip[1] "Thêm vào giỏ hàng"   ← SWAP
     btn[1] (icon trang / ProductPage) → tooltip[0] "Xem chi tiết"    ← SWAP
   ========================================================================== */
(function () {
    const DESKTOP_MIN = 1320;

    const initProductTooltips = () => {
        if (window.innerWidth < DESKTOP_MIN) return;

        document.querySelectorAll('.product_card .product-overlay[data-type="quick-view"]').forEach((overlay) => {
            if (overlay.dataset.emilyTooltipReady === 'true') return;
            overlay.dataset.emilyTooltipReady = 'true';

            const outerContainer = overlay.querySelector('container');
            if (!outerContainer) return;

            // Lấy các button icon (container con trực tiếp có class cursor-pointer)
            const iconBtns = Array.from(outerContainer.querySelectorAll(':scope > container.cursor-pointer'));

            // Lấy các tooltip div (div con trực tiếp có id bắt đầu bằng BUTTON-)
            const tooltips = Array.from(outerContainer.querySelectorAll(':scope > div[id^="BUTTON-"]'));

            if (iconBtns.length < 2 || tooltips.length < 2) return;

            // Mapping đảo: btn[0] ↔ tooltip[1], btn[1] ↔ tooltip[0]
            const mapping = [
                { btn: iconBtns[0], tip: tooltips[1] },
                { btn: iconBtns[1], tip: tooltips[0] },
            ];

            mapping.forEach(({ btn, tip }) => {
                btn.addEventListener('mouseenter', () => {
                    tip.classList.add('--tooltip-active');
                });
                btn.addEventListener('mouseleave', () => {
                    tip.classList.remove('--tooltip-active');
                });
            });
        });
    };

    const initWithDelay = () => {
        initProductTooltips();
        setTimeout(initProductTooltips, 500);
        setTimeout(initProductTooltips, 1500);
    };

    document.addEventListener('DOMContentLoaded', initWithDelay);
    window.addEventListener('load', initWithDelay);

    if ('MutationObserver' in window) {
        const observer = new MutationObserver(() => {
            if (window.innerWidth >= DESKTOP_MIN) initProductTooltips();
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    window.addEventListener('resize', () => {
        if (window.innerWidth >= DESKTOP_MIN) initProductTooltips();
    });
})();

(function () {
    var button = document.querySelector(".scroll-top");
    if (!button) return;

    window.addEventListener("scroll", function () {
        if (window.scrollY > 240) {
            button.classList.add("is-visible");
        } else {
            button.classList.remove("is-visible");
        }
    }, { passive: true });

    button.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
})();

/* =============================================================
   MÃ XỬ LÝ CLICK TAG TỪ KHÓA TÌM KIẾM PHỔ BIẾN (WEBCAKE)
   ============================================================= */
/* ==========================================================================
   5. CATEGORY TITLE - ẨN TIÊU ĐỀ KHI Ở TRANG TẤT CẢ SẢN PHẨM
   Khi không có danh mục cụ thể được chọn, phần mô tả danh mục sẽ rỗng.
   Dựa vào đó để ẩn .cate-title (tiêu đề "Tất cả sản phẩm").
   ========================================================================== */
(function () {
    const hideCateTitleIfAllProducts = () => {
        const descEl = document.querySelector('[data-target="category::category_description"] .x-text');
        const titleEl = document.querySelector('.cate-title');
        if (!descEl || !titleEl) return;

        // Nếu mô tả rỗng → đang ở trang Tất cả sản phẩm → ẩn tiêu đề
        const descText = descEl.textContent.trim();
        if (descText === '') {
            titleEl.style.display = 'none';
        } else {
            titleEl.style.display = '';
        }
    };

    document.addEventListener('DOMContentLoaded', hideCateTitleIfAllProducts);
    window.addEventListener('load', hideCateTitleIfAllProducts);
    setTimeout(hideCateTitleIfAllProducts, 300);
    setTimeout(hideCateTitleIfAllProducts, 1000);
})();

document.addEventListener('DOMContentLoaded', function () {
    // 1. Quét tất cả các tag có gắn class .search-keyword-tag
    const keywordTags = document.querySelectorAll('.search-keyword-tag');

    keywordTags.forEach(function (tag) {
        // Thêm con trỏ dạng bàn tay khi hover
        tag.style.cursor = 'pointer';

        tag.addEventListener('click', function (e) {
            e.preventDefault();

            // 2. Lấy nội dung chữ bên trong Tag và xóa khoảng trắng thừa
            const keyword = this.innerText.trim();

            if (keyword) {
                // 3. Chuyển hướng tới trang tìm kiếm của Webcake / Haravan / Storefront
                // Cấu trúc URL tìm kiếm chuẩn: /search?q=từ_khóa
                window.location.href = '/search?q=' + encodeURIComponent(keyword);
            }
        });
    });
});

/* ==========================================================================
   6. SEARCH PAGE - XỬ LÝ TRANG TÌM KIẾM

   3 trạng thái trang tìm kiếm:
   A) Trang mặc định (chưa nhập keyword):
      - .search-alert rỗng (data-target="search_result::search_name" = "")
      - grid-product--wrapper có sản phẩm (featured/default)
      → Ẩn .search-alert, ẩn grid-product.product_card
      → Tiêu đề giữ nguyên "Nhập từ khóa để tìm kiếm sản phẩm"

   B) Có kết quả tìm kiếm:
      - .search-alert có text (keyword đã nhập)
      - grid-product--wrapper có sản phẩm
      → Ẩn .search-alert
      → Đổi tiêu đề .search-results-title thành "Kết quả tìm kiếm"

   C) Không có kết quả:
      - .search-alert có text, grid-product--wrapper rỗng
      → Không làm gì cả (hiển thị mặc định đúng như thiết kế)
   ========================================================================== */
(function () {
    const TITLE_DEFAULT = 'Nhập từ khóa để tìm kiếm sản phẩm';
    const TITLE_HAS_RESULTS = 'Kết quả tìm kiếm';

    const updateSearchPage = () => {
        const alertEl = document.querySelector('.search-alert');
        const titleEl = document.querySelector('.search-results-title .x-text');
        const productGrid = document.querySelector('grid-product.product_card');
        if (!alertEl || !titleEl || !productGrid) return;

        // Lấy keyword hiện tại từ .search-alert
        const keyword = alertEl.querySelector('.x-text, p')?.textContent.trim() || '';

        // Kiểm tra grid có sản phẩm không
        const hasProducts = productGrid.querySelector('.grid-product--wrapper .slider-product--item') !== null;

        if (keyword === '') {
            // Trạng thái A: Trang mặc định → ẩn grid sản phẩm, ẩn alert
            if (productGrid.style.display !== 'none') productGrid.style.display = 'none';
            if (alertEl.style.display !== 'none') alertEl.style.display = 'none';
            if (titleEl.textContent !== TITLE_DEFAULT) titleEl.textContent = TITLE_DEFAULT;
        } else if (hasProducts) {
            // Trạng thái B: Có kết quả → ẩn alert, đổi tiêu đề
            if (productGrid.style.display !== '') productGrid.style.display = '';
            if (alertEl.style.display !== 'none') alertEl.style.display = 'none';
            if (titleEl.textContent !== TITLE_HAS_RESULTS) titleEl.textContent = TITLE_HAS_RESULTS;
        } else {
            // Trạng thái C: Không có kết quả → hiện alert, giữ nguyên tất cả
            if (productGrid.style.display !== '') productGrid.style.display = '';
            if (alertEl.style.display !== '') alertEl.style.display = '';
            if (titleEl.textContent !== TITLE_DEFAULT) titleEl.textContent = TITLE_DEFAULT;
        }
    };

    document.addEventListener('DOMContentLoaded', updateSearchPage);
    window.addEventListener('load', updateSearchPage);

    // Sử dụng setInterval định kỳ thay vì MutationObserver để đảm bảo an toàn tuyệt đối, không gây treo tab
    setInterval(updateSearchPage, 400);
})();

/* ==========================================================================
   7. SEARCH POPUP - ẨN DANH SÁCH SẢN PHẨM TRÊN POPUP KHI CHƯA NHẬP TỪ KHÓA
   Mặc định khi mở popup tìm kiếm, danh sách sản phẩm (.product-list-search)
   sẽ không hiển thị cho tới khi người dùng bắt đầu nhập từ khóa tìm kiếm.
   ========================================================================== */
(function () {
    const handlePopupSearch = () => {
        // Chỉ chọn phần tử container chính (grid-product hoặc phần tử ngoài wrapper)
        // Loại trừ các item sản phẩm con có cùng class bên trong .grid-product--wrapper
        const productList = document.querySelector('grid-product.product-list-search, .product-list-search:not(.grid-product--wrapper .product-list-search)');
        if (!productList) return;

        // Tìm kiếm ô input search tương ứng trong cùng một container/popup (hoặc globally)
        const parentContainer = productList.closest('.x-popup-droppable') || document.body;
        const searchInput = parentContainer.querySelector('.search-input input.input-search--input') ||
            parentContainer.querySelector('.search-input input') ||
            document.querySelector('.search-input input.input-search--input');
        if (!searchInput) return;

        const updateVisibility = () => {
            const query = searchInput.value.trim();
            if (query === '') {
                if (productList.style.display !== 'none') {
                    productList.style.display = 'none';
                }
            } else {
                if (productList.style.display !== '') {
                    productList.style.display = '';
                }
            }
        };

        // Đăng ký sự kiện lắng nghe thay đổi input nếu chưa đăng ký
        if (!searchInput.dataset.popupSearchObserved) {
            searchInput.dataset.popupSearchObserved = 'true';
            searchInput.addEventListener('input', updateVisibility);
            searchInput.addEventListener('keyup', updateVisibility);
            searchInput.addEventListener('change', updateVisibility);

            // Xử lý khi nhấn nút xóa nhanh (x)
            const resetBtn = parentContainer.querySelector('.search-input .btn-close') ||
                document.querySelector('.search-input .btn-close');
            if (resetBtn) {
                resetBtn.addEventListener('click', () => {
                    setTimeout(updateVisibility, 50);
                });
            }
        }

        // Chạy kiểm tra đồng bộ
        updateVisibility();
    };

    document.addEventListener('DOMContentLoaded', handlePopupSearch);
    window.addEventListener('load', handlePopupSearch);
    setInterval(handlePopupSearch, 150); // Chạy 150ms để ẩn/hiện mượt mà hơn và tránh flick
})();

; (function () {
    const DISPLAY_TIME = 5000;
    const EXIT_TIME = 1000;
    const HIDDEN_TIME = 5000;

    const customerNames = [
        "Anh Minh ở TP.HCM",
        "Chị Lan ở Hà Nội",
        "Anh Nghĩa ở Bình Phước",
        "Chị Thủy ở Đồng Nai",
        "Chị Phương ở TP.HCM",
        "Anh Tuấn ở Đà Nẵng",
        "Chị Hồng ở Kiên Giang",
        "Anh Nam ở Hải Phòng"
    ];

    const purchaseTimes = [
        "8 phút trước",
        "15 phút trước",
        "20 phút trước",
        "35 phút trước",
        "1 giờ trước",
        "2 giờ trước",
        "3 giờ trước"
    ];

    let findCount = 0;

    function randomItem(items) {
        return items[
            Math.floor(Math.random() * items.length)
        ];
    }

    function findNotificationPopup() {
        const popups = document.querySelectorAll(
            ".x-popup-droppable"
        );

        for (const popup of popups) {
            if (
                popup.querySelector(".img-noti") &&
                popup.querySelector(".txt-noti")
            ) {
                return popup;
            }
        }

        return null;
    }

    function collectProducts() {
        const products = [];
        const usedLinks = new Set();

        document
            .querySelectorAll(".slider-product--item")
            .forEach(function (card) {
                const titleElement = card.querySelector(
                    ".grid-product--title-inner"
                );

                const linkElement =
                    card.querySelector(
                        ".grid-product--title-wrapper a[href*='/products/']"
                    ) ||
                    card.querySelector(
                        ".grid-product--link[href*='/products/']"
                    );

                const imageElement = card.querySelector(
                    ".thumbnail-wrapper img"
                );

                if (
                    !titleElement ||
                    !linkElement ||
                    !imageElement
                ) {
                    return;
                }

                const title =
                    titleElement.textContent.trim();

                const href =
                    linkElement.getAttribute("href");

                const image =
                    imageElement.currentSrc ||
                    imageElement.getAttribute("src") ||
                    imageElement.getAttribute("data-src");

                if (
                    !title ||
                    !href ||
                    !image ||
                    usedLinks.has(href)
                ) {
                    return;
                }

                usedLinks.add(href);

                products.push({
                    title: title,
                    href: href,
                    image: image
                });
            });

        return products;
    }

    function updatePopupImage(popup, product) {
        const imageWrapper = popup.querySelector(
            ".img-noti"
        );

        if (!imageWrapper) return;

        imageWrapper
            .querySelectorAll("source")
            .forEach(function (source) {
                source.setAttribute(
                    "srcset",
                    product.image
                );

                source.setAttribute(
                    "data-srcset",
                    product.image
                );
            });

        const image = imageWrapper.querySelector(
            "img"
        );

        if (!image) return;

        image.src = product.image;

        image.setAttribute(
            "data-src",
            product.image
        );

        image.alt = product.title;
        image.title = product.title;
    }

    function updatePopupText(popup, product) {
        const textElement = popup.querySelector(".txt-noti .x-text");
        if (!textElement) return;

        const customer = randomItem(customerNames);
        const time = randomItem(purchaseTimes);

        // Xóa nội dung cũ
        textElement.textContent = "";

        // ===== Dòng 1: Tên sản phẩm =====
        const productLink = document.createElement("a");
        productLink.href = product.href;
        productLink.className = "product-name";
        productLink.textContent = product.title;

        // ===== Dòng 2: Nội dung giả lập + thời gian =====
        const meta = document.createElement("span");
        meta.className = "noti-meta";
        meta.textContent = `${customer} vừa mua sản phẩm cách đây ${time.replace(" trước", "")}`;

        // Gắn vào DOM
        textElement.appendChild(productLink);
        textElement.appendChild(meta);
    }

    function initializeNotification() {
        const popup =
            findNotificationPopup();

        /*
         * Chờ Webcake render popup.
         */
        if (!popup) {
            findCount += 1;

            if (findCount < 80) {
                setTimeout(
                    initializeNotification,
                    250
                );
            }

            return;
        }

        if (
            popup.dataset
                .kaylinSalesNotification === "true"
        ) {
            return;
        }

        popup.dataset
            .kaylinSalesNotification = "true";

        popup.classList.add(
            "kaylin-sales-noti"
        );

        const closeButton =
            popup.querySelector(".close-noti");

        let displayTimer = null;
        let exitTimer = null;
        let reopenTimer = null;
        let initialTimer = null;
        let contentRetryTimer = null;

        let loopStopped = false;
        let cycleStarted = false;

        let wasOpen =
            popup.classList.contains("open");

        function clearDisplayTimers() {
            clearTimeout(displayTimer);
            clearTimeout(exitTimer);

            displayTimer = null;
            exitTimer = null;
        }

        function clearAllTimers() {
            clearDisplayTimers();

            clearTimeout(reopenTimer);
            clearTimeout(initialTimer);
            clearTimeout(contentRetryTimer);

            reopenTimer = null;
            initialTimer = null;
            contentRetryTimer = null;
        }

        function refreshPopupContent(attempt) {
            const retryNumber = attempt || 0;
            const products = collectProducts();

            if (!products.length) {
                if (retryNumber < 20) {
                    clearTimeout(
                        contentRetryTimer
                    );

                    contentRetryTimer =
                        setTimeout(function () {
                            refreshPopupContent(
                                retryNumber + 1
                            );
                        }, 250);
                }

                return;
            }

            const product =
                randomItem(products);

            updatePopupImage(
                popup,
                product
            );

            updatePopupText(
                popup,
                product
            );
        }

        function otherPopupIsOpen() {
            return Array
                .from(
                    document.querySelectorAll(
                        ".x-popup-droppable.open"
                    )
                )
                .some(function (item) {
                    return item !== popup;
                });
        }

        /*
         * Tắt overlay riêng của popup thông báo.
         */
        function disableNotificationOverlay() {
            if (otherPopupIsOpen()) return;

            const overlay =
                document.querySelector(
                    ".x-popup.overlay-box"
                );

            if (overlay) {
                overlay.classList.remove("open");
                overlay.style.zIndex = "";
            }

            if (
                window.pubsub &&
                typeof window.pubsub.publish ===
                "function"
            ) {
                window.pubsub.publish(
                    "enable-body-scroll"
                );
            }
        }

        /*
         * Mở popup cho chu kỳ tiếp theo.
         */
        function openNotification() {
            if (loopStopped) return;

            /*
             * Không mở chồng lên login, cart,
             * quick view hoặc popup khác.
             */
            if (otherPopupIsOpen()) {
                reopenTimer = setTimeout(
                    openNotification,
                    1000
                );

                return;
            }

            if (
                popup.classList.contains("open")
            ) {
                return;
            }

            /*
             * Chuẩn bị nội dung trước khi hiện.
             */
            refreshPopupContent(0);

            popup.classList.remove(
                "kaylin-noti-closing"
            );

            popup.classList.add(
                "open",
                "anim"
            );

            /*
             * Popup vòng lặp không cần overlay.
             */
            disableNotificationOverlay();

            setTimeout(function () {
                disableNotificationOverlay();
            }, 0);
        }

        /*
         * Hoàn tất đóng và hẹn 5 giây sau mở lại.
         */
        function finishClose() {
            popup.classList.remove(
                "open",
                "anim",
                "kaylin-noti-closing"
            );

            popup.style.zIndex = "";

            if (!otherPopupIsOpen()) {
                const overlay =
                    document.querySelector(
                        ".x-popup.overlay-box"
                    );

                if (overlay) {
                    overlay.classList.remove("open");
                    overlay.style.zIndex = "";
                }

                if (
                    window.pubsub &&
                    typeof window.pubsub.publish ===
                    "function"
                ) {
                    window.pubsub.publish(
                        "enable-body-scroll"
                    );
                }
            }

            /*
             * Sau khi đóng, chờ 5 giây rồi mở lại.
             */
            if (!loopStopped) {
                clearTimeout(reopenTimer);

                reopenTimer = setTimeout(
                    openNotification,
                    HIDDEN_TIME
                );
            }
        }

        function closeWithAnimation(
            stopLoop
        ) {
            if (stopLoop) {
                loopStopped = true;
                clearTimeout(reopenTimer);
            }

            if (
                !popup.classList.contains("open")
            ) {
                return;
            }

            if (
                popup.classList.contains(
                    "kaylin-noti-closing"
                )
            ) {
                return;
            }

            clearTimeout(displayTimer);

            popup.classList.add(
                "kaylin-noti-closing"
            );

            exitTimer = setTimeout(
                finishClose,
                EXIT_TIME
            );
        }

        /*
         * Popup vừa được mở.
         */
        function handlePopupOpened() {
            cycleStarted = true;

            clearTimeout(initialTimer);
            clearTimeout(reopenTimer);
            clearDisplayTimers();

            popup.classList.remove(
                "kaylin-noti-closing"
            );

            disableNotificationOverlay();

            setTimeout(function () {
                disableNotificationOverlay();
            }, 0);

            /*
             * Mỗi lần mở là một sản phẩm mới.
             */
            refreshPopupContent(0);

            /*
             * Hiện 5 giây rồi tự đóng.
             */
            displayTimer = setTimeout(
                function () {
                    closeWithAnimation(false);
                },
                DISPLAY_TIME
            );
        }

        /*
         * Chuẩn bị nội dung trước lần mở đầu tiên.
         */
        refreshPopupContent(0);

        /*
         * Theo dõi đúng popup thông báo.
         */
        const observer =
            new MutationObserver(function () {
                const isOpen =
                    popup.classList.contains("open");

                if (isOpen && !wasOpen) {
                    handlePopupOpened();
                }

                if (!isOpen && wasOpen) {
                    clearDisplayTimers();

                    popup.classList.remove(
                        "kaylin-noti-closing"
                    );
                }

                wasOpen = isOpen;
            });

        observer.observe(popup, {
            attributes: true,
            attributeFilter: ["class"]
        });

        /*
         * Popup đã mở trước khi script kết nối.
         */
        if (wasOpen) {
            handlePopupOpened();
        }

        /*
         * Nếu Builder không mở được popup,
         * script sẽ tự mở lần đầu sau 5,5 giây.
         */
        initialTimer = setTimeout(
            function () {
                if (
                    !cycleStarted &&
                    !loopStopped &&
                    !popup.classList.contains(
                        "open"
                    )
                ) {
                    openNotification();
                }
            },
            5500
        );

        /*
         * Bấm nút đóng sẽ dừng vòng lặp
         * cho đến khi tải lại trang.
         */
        if (closeButton) {
            closeButton.addEventListener(
                "click",
                function () {
                    loopStopped = true;
                    clearTimeout(reopenTimer);

                    closeWithAnimation(true);
                }
            );
        }

        /*
         * Dọn timer khi rời trang.
         */
        window.addEventListener(
            "beforeunload",
            clearAllTimers,
            { once: true }
        );
    }

    if (
        document.readyState === "loading"
    ) {
        document.addEventListener(
            "DOMContentLoaded",
            initializeNotification,
            { once: true }
        );
    } else {
        initializeNotification();
    }
})();

/* ==========================================================================
   8. SP ĐÃ XEM - ẨN SECTION KHI CHƯA XEM SẢN PHẨM NÀO

   LƯU Ý (lỗi Antigravity trước đây):
   - KHÔNG dùng CSS: .sp-da-xem { display:none } + .has-viewed { display:block !important }
     Vì display:block phá layout flex/grid gốc của Webcake (vỡ lưới SP khi đã có item).
   - KHÔNG querySelector('.sp-da-xem') mù quáng: class có thể gắn nhầm cả similar_product.
     Phải nhắm đúng data-type="products_viewed".

   Cách làm đúng:
   - Chỉ ẩn/hiện bằng inline style: display:none khi rỗng; removeProperty('display')
     khi có SP → trả về display gốc của theme (flex/grid), không ép block.
   - Empty state Webcake dùng .empty-layout-product; khi có SP mới có .slider-product--item.
   ========================================================================== */
(function () {
    const PRODUCT_SEL =
        '.slider-product--item, .grid-product--wrapper [prod-id], .grid-product--wrapper a[href*="/products/"]';

    const hasProducts = (grid) => !!grid.querySelector(PRODUCT_SEL);

    const reveal = (section) => {
        section.style.removeProperty('display');
    };

    const hide = (section) => {
        section.style.setProperty('display', 'none', 'important');
    };

    const collectTargets = () => {
        const targets = [];
        const seen = new Set();

        const push = (grid) => {
            if (!grid || seen.has(grid)) return;
            seen.add(grid);
            const section =
                grid.closest('section.x-section') ||
                grid.closest('.sp-da-xem') ||
                grid;
            targets.push({ section, grid });
        };

        // Ưu tiên đúng block products_viewed
        document
            .querySelectorAll('grid-product[data-type="products_viewed"]')
            .forEach(push);

        // Fallback: .sp-da-xem không phải similar_product (khi thiếu data-type)
        if (!targets.length) {
            document.querySelectorAll('.sp-da-xem').forEach((el) => {
                if (el.querySelector('grid-product[data-type="similar_product"]')) return;
                const grid = el.matches('grid-product')
                    ? el
                    : el.querySelector('grid-product');
                push(grid);
            });
        }

        return targets;
    };

    const initRecentlyViewed = () => {
        const targets = collectTargets();
        if (!targets.length) return;

        targets.forEach(({ section, grid }) => {
            // Re-run: chỉ sync ẩn/hiện, không gắn observer trùng
            if (section.dataset.emilyRvReady === 'true') {
                if (hasProducts(grid)) reveal(section);
                else hide(section);
                return;
            }
            section.dataset.emilyRvReady = 'true';

            // Ẩn trước để không nháy empty layout
            hide(section);

            if (hasProducts(grid)) {
                reveal(section);
                return;
            }

            const observer = new MutationObserver(() => {
                if (hasProducts(grid)) {
                    reveal(section);
                    observer.disconnect();
                }
            });
            observer.observe(grid, { childList: true, subtree: true });

            // 10s vẫn rỗng → giữ ẩn
            setTimeout(() => {
                observer.disconnect();
                if (hasProducts(grid)) reveal(section);
                else hide(section);
            }, 10000);
        });
    };

    // Chỉ chạy trên trang product (nếu PAGE_INFO có sẵn)
    const pageType =
        typeof PAGE_INFO !== 'undefined' && PAGE_INFO && PAGE_INFO.type
            ? PAGE_INFO.type
            : '';
    if (pageType && pageType !== 'product') return;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initRecentlyViewed, { once: true });
    } else {
        initRecentlyViewed();
    }
    window.addEventListener('load', initRecentlyViewed, { once: true });
    setTimeout(initRecentlyViewed, 500);
    setTimeout(initRecentlyViewed, 1500);
})();
